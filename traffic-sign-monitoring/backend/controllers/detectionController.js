// // ====================================
// // backend/controllers/detectionController.js
// // ====================================
// const axios = require('axios');
// const sharp = require('sharp');
// const fs = require('fs').promises;
// const path = require('path');
// const Detection = require('../models/Detection');

// const ML_API_URL = process.env.ML_API_URL || 'http://localhost:5001';

// const processImage = async (req, res) => {
//   try {
//     const startTime = Date.now();
    
//     if (!req.file) {
//       return res.status(400).json({ message: 'No image file provided' });
//     }

//     const { latitude, longitude, address } = req.body;

//     if (!latitude || !longitude) {
//       return res.status(400).json({ message: 'GPS location is required' });
//     }

//     // Get image metadata
//     const imageBuffer = await fs.readFile(req.file.path);
//     const metadata = await sharp(imageBuffer).metadata();

//     // Prepare image for ML model
//     const processedImagePath = await prepareImageForML(req.file.path);

//     // Send to ML model for prediction
//     const prediction = await getPredictionFromML(processedImagePath);

//     // Save detection record
//     const detection = new Detection({
//       userId: req.user._id,
//       imagePath: req.file.path,
//       originalFilename: req.file.originalname,
//       location: {
//         latitude: parseFloat(latitude),
//         longitude: parseFloat(longitude),
//         address: address || 'Unknown location'
//       },
//       prediction: {
//         isDamaged: prediction.is_damaged,
//         confidence: prediction.confidence,
//         damageType: prediction.damage_type || 'none'
//       },
//       processingTime: Date.now() - startTime,
//       imageMetadata: {
//         size: req.file.size,
//         mimetype: req.file.mimetype,
//         dimensions: {
//           width: metadata.width,
//           height: metadata.height
//         }
//       }
//     });

//     await detection.save();

//     res.json({
//       success: true,
//       detection: detection,
//       message: prediction.is_damaged ? 
//         'Damage detected in traffic sign!' : 
//         'Traffic sign appears to be in good condition'
//     });

//   } catch (error) {
//     console.error('Process image error:', error);
    
//     // Clean up uploaded file on error
//     if (req.file && req.file.path) {
//       try {
//         await fs.unlink(req.file.path);
//       } catch (unlinkError) {
//         console.error('Error deleting file:', unlinkError);
//       }
//     }
    
//     res.status(500).json({ 
//       message: 'Error processing image',
//       error: error.message 
//     });
//   }
// };

// const prepareImageForML = async (imagePath) => {
//   try {
//     // Resize and normalize image for ML model
//     const processedPath = imagePath.replace('.jpg', '_processed.jpg').replace('.png', '_processed.png');
    
//     await sharp(imagePath)
//       .resize(224, 224)
//       .normalize()
//       .jpeg({ quality: 90 })
//       .toFile(processedPath);
    
//     return processedPath;
//   } catch (error) {
//     console.error('Image preparation error:', error);
//     throw new Error('Failed to prepare image for ML processing');
//   }
// };

// const getPredictionFromML = async (imagePath) => {
//   try {
//     const imageBuffer = await fs.readFile(imagePath);
//     const base64Image = imageBuffer.toString('base64');
    
//     const response = await axios.post(`${ML_API_URL}/predict`, {
//       image: base64Image,
//       image_format: path.extname(imagePath).substring(1)
//     }, {
//       timeout: 30000 // 30 second timeout
//     });

//     // Clean up processed image
//     try {
//       await fs.unlink(imagePath);
//     } catch (unlinkError) {
//       console.error('Error deleting processed image:', unlinkError);
//     }

//     return response.data;
//   } catch (error) {
//     console.error('ML prediction error:', error);
    
//     // Return default prediction if ML service is down
//     return {
//       is_damaged: false,
//       confidence: 0.5,
//       damage_type: 'unknown',
//       error: 'ML service unavailable'
//     };
//   }
// };

// const getDetectionHistory = async (req, res) => {
//   try {
//     const { page = 1, limit = 10, damaged_only = false } = req.query;
//     const skip = (page - 1) * limit;

//     let filter = { userId: req.user._id };
//     if (damaged_only === 'true') {
//       filter['prediction.isDamaged'] = true;
//     }

//     const detections = await Detection.find(filter)
//       .sort({ createdAt: -1 })
//       .skip(parseInt(skip))
//       .limit(parseInt(limit))
//       .populate('userId', 'username');

//     const total = await Detection.countDocuments(filter);

//     res.json({
//       detections,
//       pagination: {
//         currentPage: parseInt(page),
//         totalPages: Math.ceil(total / limit),
//         totalRecords: total,
//         hasNext: skip + limit < total,
//         hasPrev: page > 1
//       }
//     });
//   } catch (error) {
//     console.error('Get detection history error:', error);
//     res.status(500).json({ message: 'Error fetching detection history' });
//   }
// };

// const getDetectionStats = async (req, res) => {
//   try {
//     const userId = req.user._id;

//     const stats = await Detection.aggregate([
//       { $match: { userId: userId } },
//       {
//         $group: {
//           _id: null,
//           totalDetections: { $sum: 1 },
//           damagedCount: {
//             $sum: { $cond: ['$prediction.isDamaged', 1, 0] }
//           },
//           avgConfidence: { $avg: '$prediction.confidence' },
//           avgProcessingTime: { $avg: '$processingTime' }
//         }
//       }
//     ]);

//     const result = stats[0] || {
//       totalDetections: 0,
//       damagedCount: 0,
//       avgConfidence: 0,
//       avgProcessingTime: 0
//     };

//     result.undamagedCount = result.totalDetections - result.damagedCount;
//     result.damageRate = result.totalDetections > 0 ? 
//       (result.damagedCount / result.totalDetections) * 100 : 0;

//     res.json(result);
//   } catch (error) {
//     console.error('Get detection stats error:', error);
//     res.status(500).json({ message: 'Error fetching detection statistics' });
//   }
// };

// const deleteDetection = async (req, res) => {
//   try {
//     const { id } = req.params;
    
//     const detection = await Detection.findOne({ 
//       _id: id, 
//       userId: req.user._id 
//     });

//     if (!detection) {
//       return res.status(404).json({ message: 'Detection not found' });
//     }

//     // Delete associated image file
//     try {
//       await fs.unlink(detection.imagePath);
//     } catch (fileError) {
//       console.error('Error deleting image file:', fileError);
//     }

//     await Detection.findByIdAndDelete(id);

//     res.json({ message: 'Detection deleted successfully' });
//   } catch (error) {
//     console.error('Delete detection error:', error);
//     res.status(500).json({ message: 'Error deleting detection' });
//   }
// };

// module.exports = {
//   processImage,
//   getDetectionHistory,
//   getDetectionStats,
//   deleteDetection
// };

const axios = require('axios');
const sharp = require('sharp');
const fs = require('fs').promises;
const path = require('path');
const Detection = require('../models/Detection');

const ML_API_URL = process.env.ML_API_URL || 'http://localhost:5001';

// Valid damage types (must match your database schema)
const VALID_DAMAGE_TYPES = [
  'scratched', 'faded', 'graffiti', 'weathered', 'obstructed', 
  'general_damage', 'severe', 'moderate', 'minor', 'none'
];

const processImage = async (req, res) => {
  try {
    const startTime = Date.now();
    
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' });
    }

    const { latitude, longitude, address } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({ message: 'GPS location is required' });
    }

    console.log('📷 Processing image:', req.file.originalname);

    // Get image metadata
    const imageBuffer = await fs.readFile(req.file.path);
    const metadata = await sharp(imageBuffer).metadata();

    // Prepare image for ML model
    const processedImagePath = await prepareImageForML(req.file.path);

    // Send to ML model for prediction
    let prediction;
    try {
      prediction = await getPredictionFromML(processedImagePath);
      console.log('🤖 ML Prediction received:', prediction);
    } catch (mlError) {
      console.warn('⚠️ ML service error, using fallback:', mlError.message);
      
      // Fallback prediction when ML service fails
      prediction = {
        is_damaged: false,
        confidence: 0.5,
        damage_type: 'none',
        processing_time_ms: 100,
        fallback: true
      };
    }

    // Validate and sanitize damage type
    let damageType = sanitizeDamageType(prediction.damage_type);
    console.log('🔧 Sanitized damage type:', damageType);

    // Save detection record
    const detection = new Detection({
      userId: req.user._id,
      imagePath: req.file.path,
      originalFilename: req.file.originalname,
      location: {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        address: address || 'Unknown location'
      },
      prediction: {
        isDamaged: Boolean(prediction.is_damaged),
        confidence: Math.max(0, Math.min(1, prediction.confidence || 0.5)),
        damageType: damageType
      },
      processingTime: Date.now() - startTime,
      imageMetadata: {
        size: req.file.size,
        mimetype: req.file.mimetype,
        dimensions: {
          width: metadata.width,
          height: metadata.height
        }
      }
    });

    await detection.save();
    console.log('✅ Detection saved to database');

    res.json({
      success: true,
      detection: detection,
      message: prediction.is_damaged ? 
        `Damage detected: \${damageType}` : 
        'Traffic sign appears to be in good condition',
      mlServiceStatus: prediction.fallback ? 'fallback' : 'active'
    });

  } catch (error) {
    console.error('❌ Process image error:', error);
    
    // Clean up uploaded file on error
    if (req.file && req.file.path) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting file:', unlinkError);
      }
    }
    
    res.status(500).json({ 
      message: 'Error processing image',
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

function sanitizeDamageType(rawDamageType) {
  if (!rawDamageType || rawDamageType === null || rawDamageType === undefined) {
    return 'none';
  }
  
  const damageType = String(rawDamageType).toLowerCase().trim();
  
  // Direct matches
  if (VALID_DAMAGE_TYPES.includes(damageType)) {
    return damageType;
  }
  
  // Fuzzy matching for common variations
  const mappings = {
    'unknown': 'general_damage',
    'damage': 'general_damage',
    'damaged': 'general_damage',
    'severe_damage': 'severe',
    'moderate_damage': 'moderate',
    'minor_damage': 'minor',
    'light': 'minor',
    'heavy': 'severe',
    'rust': 'weathered',
    'rusted': 'weathered',
    'worn': 'weathered',
    'vandalism': 'graffiti',
    'painted': 'graffiti',
    'covered': 'obstructed',
    'blocked': 'obstructed',
    'dirty': 'weathered',
    'old': 'weathered',
    'crack': 'scratched',
    'cracked': 'scratched',
    'broken': 'general_damage',
    'torn': 'general_damage'
  };
  
  if (mappings[damageType]) {
    console.log(`🔄 Mapped '\${damageType}' to '\${mappings[damageType]}'`);
    return mappings[damageType];
  }
  
  // If still no match, default to appropriate category
  if (damageType.includes('damage') || damageType.includes('broken') || damageType.includes('severe')) {
    return 'general_damage';
  }
  
  console.log(`⚠️ Unknown damage type '\${damageType}', defaulting to 'none'`);
  return 'none';
}

const prepareImageForML = async (imagePath) => {
  try {
    const processedPath = imagePath.replace(/\\.(jpg|jpeg|png)$/i, '_processed.jpg');
    
    await sharp(imagePath)
      .resize(224, 224)
      .normalize()
      .jpeg({ quality: 90 })
      .toFile(processedPath);
    
    return processedPath;
  } catch (error) {
    console.error('Image preparation error:', error);
    throw new Error('Failed to prepare image for ML processing');
  }
};

const getPredictionFromML = async (imagePath) => {
  try {
    const imageBuffer = await fs.readFile(imagePath);
    const base64Image = imageBuffer.toString('base64');
    
    console.log(`🔄 Sending request to ML API: \${ML_API_URL}/predict`);
    
    const response = await axios.post(`\${ML_API_URL}/predict`, {
      image: base64Image,
      image_format: path.extname(imagePath).substring(1)
    }, {
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Clean up processed image
    try {
      await fs.unlink(imagePath);
    } catch (unlinkError) {
      console.error('Error deleting processed image:', unlinkError);
    }

    return response.data;
    
  } catch (error) {
    console.error('❌ ML prediction error:', error.message);
    
    // Clean up processed image even on error
    try {
      await fs.unlink(imagePath);
    } catch (unlinkError) {
      // Ignore cleanup errors
    }
    
    throw error;
  }
};

const getDetectionHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10, damaged_only = false } = req.query;
    const skip = (page - 1) * limit;

    let filter = { userId: req.user._id };
    if (damaged_only === 'true') {
      filter['prediction.isDamaged'] = true;
    }

    const detections = await Detection.find(filter)
      .sort({ createdAt: -1 })
      .skip(parseInt(skip))
      .limit(parseInt(limit))
      .populate('userId', 'username');

    const total = await Detection.countDocuments(filter);

    res.json({
      detections,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        hasNext: skip + limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get detection history error:', error);
    res.status(500).json({ message: 'Error fetching detection history' });
  }
};

const getDetectionStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const stats = await Detection.aggregate([
      { $match: { userId: userId } },
      {
        $group: {
          _id: null,
          totalDetections: { $sum: 1 },
          damagedCount: {
            $sum: { $cond: ['$prediction.isDamaged', 1, 0] }
          },
          avgConfidence: { $avg: '$prediction.confidence' },
          avgProcessingTime: { $avg: '$processingTime' }
        }
      }
    ]);

    const result = stats[0] || {
      totalDetections: 0,
      damagedCount: 0,
      avgConfidence: 0,
      avgProcessingTime: 0
    };

    result.undamagedCount = result.totalDetections - result.damagedCount;
    result.damageRate = result.totalDetections > 0 ? 
      (result.damagedCount / result.totalDetections) * 100 : 0;

    res.json(result);
  } catch (error) {
    console.error('Get detection stats error:', error);
    res.status(500).json({ message: 'Error fetching detection statistics' });
  }
};

const deleteDetection = async (req, res) => {
  try {
    const { id } = req.params;
    
    const detection = await Detection.findOne({ 
      _id: id, 
      userId: req.user._id 
    });

    if (!detection) {
      return res.status(404).json({ message: 'Detection not found' });
    }

    // Delete associated image file
    try {
      await fs.unlink(detection.imagePath);
    } catch (fileError) {
      console.error('Error deleting image file:', fileError);
    }

    await Detection.findByIdAndDelete(id);

    res.json({ message: 'Detection deleted successfully' });
  } catch (error) {
    console.error('Delete detection error:', error);
    res.status(500).json({ message: 'Error deleting detection' });
  }
};

// ... rest of your existing functions

module.exports = {
  processImage,
  getDetectionHistory,
  getDetectionStats,
  deleteDetection
};
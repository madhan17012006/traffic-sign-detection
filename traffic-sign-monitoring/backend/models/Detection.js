// ====================================
// backend/models/Detection.js
// ====================================
const mongoose = require('mongoose');

const detectionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  imagePath: {
    type: String,
    required: true
  },
  originalFilename: {
    type: String,
    required: true
  },
  location: {
    latitude: {
      type: Number,
      required: true,
      min: -90,
      max: 90
    },
    longitude: {
      type: Number,
      required: true,
      min: -180,
      max: 180
    },
    address: {
      type: String,
      trim: true
    }
  },
  prediction: {
    isDamaged: {
      type: Boolean,
      required: true
    },
    confidence: {
      type: Number,
      required: true,
      min: 0,
      max: 1
    },
    damageType: {
      type: String,
      enum: ['scratched', 'faded', 'graffiti', 'weathered', 'obstructed', 'general_damage', 'none'],
      default: 'none'
    }
  },
  processingTime: {
    type: Number, // in milliseconds
    required: true
  },
  imageMetadata: {
    size: Number,
    mimetype: String,
    dimensions: {
      width: Number,
      height: Number
    }
  }
}, {
  timestamps: true
});

// Index for efficient querying
detectionSchema.index({ userId: 1, createdAt: -1 });
detectionSchema.index({ 'prediction.isDamaged': 1 });
detectionSchema.index({ 'location.latitude': 1, 'location.longitude': 1 });

module.exports = mongoose.model('Detection', detectionSchema);
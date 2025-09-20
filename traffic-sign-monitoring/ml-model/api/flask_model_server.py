import os
import base64
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
from PIL import Image
import io
import time
import logging
import cv2

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Global model variable
model = None
MODEL_PATH = '../models/traffic_sign_damage_detector_colab.h5'

def load_model():
    """Load the trained model"""
    global model
    try:
        if os.path.exists(MODEL_PATH):
            model = tf.keras.models.load_model(MODEL_PATH)
            logger.info(f"✅ Model loaded successfully from {MODEL_PATH}")
            return True
        else:
            logger.error(f"❌ Model file not found at {MODEL_PATH}")
            return False
    except Exception as e:
        logger.error(f"❌ Error loading model: {e}")
        return False

def preprocess_image(image_data):
    """Preprocess image for model inference"""
    try:
        # Decode base64 image
        image_bytes = base64.b64decode(image_data)
        image = Image.open(io.BytesIO(image_bytes)).convert('RGB')
        
        # Resize to model input size
        image = image.resize((224, 224), Image.Resampling.LANCZOS)
        
        # Convert to numpy array and normalize
        image_array = np.array(image) / 255.0
        
        # Add batch dimension
        image_array = np.expand_dims(image_array, axis=0)
        
        return image_array, image
        
    except Exception as e:
        logger.error(f"❌ Image preprocessing error: {e}")
        raise Exception(f"Error preprocessing image: {e}")

def analyze_damage_type(image_array, prediction_score, original_image):
    """
    Analyze the type of damage using image analysis heuristics
    This provides more specific damage classification
    """
    try:
        # Convert back to OpenCV format for analysis
        image = np.array(original_image)
        gray = cv2.cvtColor(image, cv2.COLOR_RGB2GRAY)
        
        # Calculate image statistics
        brightness = np.mean(gray)
        contrast = np.std(gray)
        blur_score = cv2.Laplacian(gray, cv2.CV_64F).var()
        
        # Color analysis
        hsv = cv2.cvtColor(image, cv2.COLOR_RGB2HSV)
        saturation = np.mean(hsv[:,:,1])
        
        # Edge detection for scratches/damage
        edges = cv2.Canny(gray, 50, 150)
        edge_density = np.sum(edges > 0) / (edges.shape[0] * edges.shape[1])
        
        logger.info(f"Image analysis - Brightness: {brightness:.1f}, Contrast: {contrast:.1f}, Blur: {blur_score:.1f}, Saturation: {saturation:.1f}, Edge density: {edge_density:.3f}")
        
        # Determine damage type based on analysis
        if prediction_score > 0.5:  # Image is damaged
            if brightness < 100:  # Very dark
                return 'faded'
            elif saturation < 50:  # Low color saturation
                return 'weathered'
            elif blur_score < 100:  # Very blurry
                return 'weathered'
            elif edge_density > 0.15:  # High edge density (scratches/graffiti)
                if contrast > 60:
                    return 'graffiti'
                else:
                    return 'scratched'
            elif brightness > 200 and contrast < 30:  # Washed out
                return 'faded'
            elif prediction_score > 0.8:
                return 'general_damage'
            else:
                return 'minor'
        else:
            return 'none'
            
    except Exception as e:
        logger.error(f"❌ Error analyzing damage type: {e}")
        return 'none'  # Default to none if analysis fails

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None,
        'model_path': MODEL_PATH
    })

@app.route('/predict', methods=['POST'])
def predict_damage():
    """Main prediction endpoint with improved damage classification"""
    try:
        logger.info("📥 Received prediction request")
        
        # Check if model is loaded
        if model is None:
            logger.error("❌ Model not loaded")
            return jsonify({'error': 'Model not loaded'}), 503
        
        # Get request data
        data = request.get_json()
        
        if not data or 'image' not in data:
            logger.error("❌ No image data in request")
            return jsonify({'error': 'No image data provided'}), 400
        
        # Preprocess image
        processed_image, original_image = preprocess_image(data['image'])
        
        # Make prediction
        start_time = time.time()
        prediction = model.predict(processed_image, verbose=0)
        processing_time = (time.time() - start_time) * 1000
        
        # Extract prediction values
        damage_probability = float(prediction[0][0])
        is_damaged = damage_probability > 0.5
        confidence = max(damage_probability, 1 - damage_probability)
        
        # Analyze damage type using improved classification
        damage_type = analyze_damage_type(processed_image, damage_probability, original_image)
        
        logger.info(f"✅ Prediction: damaged={is_damaged}, confidence={confidence:.3f}, type={damage_type}")
        
        # Prepare response
        response = {
            'is_damaged': is_damaged,
            'confidence': float(confidence),
            'damage_probability': float(damage_probability),
            'damage_type': damage_type,
            'processing_time_ms': float(processing_time),
            'model_version': '1.0'
        }
        
        return jsonify(response)
        
    except Exception as e:
        logger.error(f"❌ Prediction error: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("🚀 Starting Enhanced ML Server...")
    
    # Load model on startup
    if load_model():
        print("✅ Server ready with damage classification!")
    else:
        print("❌ Server starting without model")
    
    # Start Flask app
    app.run(host='0.0.0.0', port=5001, debug=False, threaded=True)

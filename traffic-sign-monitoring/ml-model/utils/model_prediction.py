import tensorflow as tf
import numpy as np
import cv2
from PIL import Image
import base64
import io

def load_model(model_path):
    """Load the trained damage detection model"""
    return tf.keras.models.load_model(model_path)

def preprocess_image(image_data, image_format='jpg'):
    """Preprocess image for model inference"""
    try:
        # Decode base64 image
        if isinstance(image_data, str):
            image_bytes = base64.b64decode(image_data)
            image = Image.open(io.BytesIO(image_bytes)).convert('RGB')
        else:
            image = Image.fromarray(image_data)
        
        # Resize to model input size
        image = image.resize((224, 224), Image.Resampling.LANCZOS)
        
        # Convert to numpy array and normalize
        image_array = np.array(image) / 255.0
        
        # Add batch dimension
        image_array = np.expand_dims(image_array, axis=0)
        
        return image_array
        
    except Exception as e:
        raise Exception(f"Error preprocessing image: {e}")

def predict_damage(model, image_array):
    """Predict if traffic sign is damaged"""
    try:
        # Make prediction
        prediction = model.predict(image_array, verbose=0)
        damage_probability = float(prediction[0][0])
        
        # Determine result
        is_damaged = damage_probability > 0.5
        confidence = max(damage_probability, 1 - damage_probability)
        
        # Determine damage type (simple heuristic)
        damage_type = 'none'
        if is_damaged:
            if damage_probability > 0.8:
                damage_type = 'severe_damage'
            elif damage_probability > 0.65:
                damage_type = 'moderate_damage'
            else:
                damage_type = 'minor_damage'
        
        return {
            'is_damaged': is_damaged,
            'confidence': float(confidence),
            'damage_probability': float(damage_probability),
            'damage_type': damage_type
        }
        
    except Exception as e:
        raise Exception(f"Prediction error: {e}")

# Example usage:
# model = load_model('traffic_sign_damage_detector.h5')
# image_array = preprocess_image(image_data, 'jpg')
# result = predict_damage(model, image_array)

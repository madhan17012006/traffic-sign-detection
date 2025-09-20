from flask import Flask, request, jsonify
from flask_cors import CORS
import time

app = Flask(__name__)
CORS(app)

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'healthy',
        'model_loaded': True
    })

@app.route('/predict', methods=['POST'])
def predict():
    time.sleep(0.1)  # Simulate processing
    return jsonify({
        'is_damaged': False,
        'confidence': 0.85,
        'damage_type': 'none',
        'processing_time_ms': 100
    })

if __name__ == '__main__':
    print("🧪 Starting TEST ML Server...")
    app.run(host='0.0.0.0', port=5001, debug=True)
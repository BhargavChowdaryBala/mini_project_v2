from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
import cv2
import numpy as np
import base64
from anpr_logic import process_image

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = 'uploads'
PROCESSED_FOLDER = 'processed'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(PROCESSED_FOLDER, exist_ok=True)

@app.route('/api/predict', methods=['POST'])
def predict():
    print("Received request at /api/predict", flush=True)
    if 'file' not in request.files:
        print("Error: No file part in request", flush=True)
        return jsonify({"error": "No file part"}), 400
    
    file = request.files['file']
    if file.filename == '':
        print("Error: No selected file", flush=True)
        return jsonify({"error": "No selected file"}), 400

    # Save uploaded file
    file_path = os.path.join(UPLOAD_FOLDER, file.filename)
    print(f"Saving file to {file_path}", flush=True)
    file.save(file_path)
    print("File saved successfully", flush=True)

    # Process
    try:
        print("Calling process_image...", flush=True)
        result = process_image(file_path, output_folder=PROCESSED_FOLDER)
        print(f"process_image returned: {result.get('status')}", flush=True)
        
        # Add Encode cropped image to base64 to send back directly
        if result.get("status") == "success":
            crop_path = os.path.join(PROCESSED_FOLDER, result.get("cropped_image_path"))
            if os.path.exists(crop_path):
                with open(crop_path, "rb") as image_file:
                    encoded_string = base64.b64encode(image_file.read()).decode('utf-8')
                    result["cropped_image_base64"] = f"data:image/jpeg;base64,{encoded_string}"
        
        print("Returning JSON response", flush=True)
        return jsonify(result)
    except Exception as e:
        print(f"Error processing image: {e}", flush=True)
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@app.route('/api/test', methods=['GET'])
def test():
    return jsonify({"status": "Backend is running"})

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port)

import requests
import cv2
import numpy as np
import os

# Create a dummy image
def create_dummy_image(filename="test_image.jpg"):
    img = np.zeros((640, 640, 3), dtype=np.uint8)
    cv2.putText(img, "TEST PLATE", (50, 320), cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 255), 2)
    cv2.imwrite(filename, img)
    return filename

image_path = "test_image.jpg"
if not os.path.exists(image_path):
    create_dummy_image(image_path)

url = "http://127.0.0.1:5000/api/predict"

print(f"Sending request to {url}...")
try:
    with open(image_path, 'rb') as f:
        files = {'file': f}
        # Timeout after 5 seconds to fail fast if stuck
        response = requests.post(url, files=files, timeout=10)
    
    print(f"Status: {response.status_code}")
    print(response.json())
except Exception as e:
    print(f"Failed: {e}")

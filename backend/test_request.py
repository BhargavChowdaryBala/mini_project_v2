import requests
import cv2
import numpy as np
import os

# Create a dummy image if no image is found
def create_dummy_image(filename="test_image.jpg"):
    # Create a black image
    img = np.zeros((640, 640, 3), dtype=np.uint8)
    # Add some text or shapes just so it's not empty
    cv2.putText(img, "TEST PLATE", (50, 320), cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 255), 2)
    cv2.imwrite(filename, img)
    return filename

image_path = "test_image.jpg"
if not os.path.exists(image_path):
    create_dummy_image(image_path)

url = "http://127.0.0.1:5000/api/predict"

print(f"Sending request to {url} with {image_path}...")
try:
    with open(image_path, 'rb') as f:
        files = {'file': f}
        response = requests.post(url, files=files)
    
    print(f"Status Code: {response.status_code}")
    print("Response JSON:")
    print(response.json())
except Exception as e:
    print(f"Request failed: {e}")

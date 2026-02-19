import sys
import os

print("Checking Python version...")
print(sys.version)

print("\nChecking imports...")
try:
    import flask
    print(f"Flask version: {flask.__version__}")
    import flask_cors
    print("flask_cors imported")
    import cv2
    print(f"OpenCV version: {cv2.__version__}")
    import ultralytics
    print(f"Ultralytics version: {ultralytics.__version__}")
    import paddleocr
    print(f"PaddleOCR version: {paddleocr.__version__}")
    import numpy
    print(f"Numpy version: {numpy.__version__}")
except ImportError as e:
    print(f"Import Error: {e}")
    sys.exit(1)

print("\nChecking Model File...")
if os.path.exists("best.pt"):
    print("best.pt found.")
else:
    print("ERROR: best.pt NOT found!")

print("\nBackend environment seems OK.")

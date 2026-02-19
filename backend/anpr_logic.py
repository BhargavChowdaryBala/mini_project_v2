import cv2
import os
import re
import time
import numpy as np
from ultralytics import YOLO
from paddleocr import PaddleOCR

# Initialize models
# Assuming best.pt is in the same directory or passed as an absolute path
try:
    model = YOLO("best.pt")
except Exception as e:
    print(f"Error loading YOLO model: {e}")
    # Fallback or exit? For now, we'll let it fail if model is missing as it's critical
    model = None

# Disable OneDNN/MKLDNN to fix Windows compatibility issues
os.environ["FLAGS_use_mkldnn"] = "0"
os.environ["FLAGS_enable_onednn"] = "0"

# Initialize PaddleOCR
ocr = PaddleOCR(use_angle_cls=True, lang='en', enable_mkldnn=False)

def extract_indian_number_plate(text_list):
    """
    Extracts Indian number plate format from a list of OCR text results.
    """
    # Join OCR outputs
    text = " ".join(text_list).upper()

    # Remove IND / ND noise
    text = re.sub(r'\bIND\b|\bND\b', '', text)

    # Remove all non-alphanumeric chars
    cleaned_text = re.sub(r'[^A-Z0-9]', '', text)

    # Safe OCR corrections
    cleaned_text = cleaned_text.replace('O', '0').replace('I', '1')

    # ✅ Bharat Series: YYBHXXXX + optional letters
    match = re.search(r'\d{2}BH\d{4}[A-Z]{0,2}', cleaned_text)
    if match:
        return match.group()

    # ✅ Normal Indian plates fallback
    # Expanded regex to catch standard formats like MH12DE1433
    # Also matches cases where one state char is missing/misread (e.g., P03TC4945)
    match = re.search(r'[A-Z]{1,2}\d{1,2}[A-Z]{1,2}\d{3,4}', cleaned_text) 
    if match:
        return match.group()
    
    # Try a looser match if strict fails (for transport vehicles etc)
    match = re.search(r'[A-Z]{1,2}\d{2}[A-Z]{0,2}\d{4}', cleaned_text)
    if match:
        return match.group()

    # Fallback: If strict patterns fail, explicitly state it's not recognized as Indian
    return "Not an Indian Plate"

def process_image(image_path, output_folder="processed"):
    """
    Process an image: Detect plate, crop, OCR, and return results.
    """
    print("Starting process_image...", flush=True)
    if model is None:
        print("Error: YOLO model is None", flush=True)
        return {"error": "YOLO model not loaded"}

    img = cv2.imread(image_path)
    if img is None:
        print(f"Error: Could not read image at {image_path}", flush=True)
        return {"error": "Could not read image"}

    start_time = time.time()
    
    # YOLO Prediction
    print("Running YOLO prediction...", flush=True)
    yolo_start = time.time()
    results = model.predict(source=img, conf=0.4)
    yolo_end = time.time()
    yolo_time_ms = (yolo_end - yolo_start) * 1000
    print(f"YOLO prediction complete. Detected {len(results)} results. Time: {yolo_time_ms:.2f}ms", flush=True)

    plate_img = None
    plate_coords = None
    
    # Ensure output folder exists
    os.makedirs(output_folder, exist_ok=True)

    # Extract the first valid box
    for r in results:
        print(f"Checking result with {len(r.boxes)} boxes.", flush=True)
        for box in r.boxes:
            x1, y1, x2, y2 = map(int, box.xyxy[0])
            plate_img = img[y1:y2, x1:x2]
            plate_coords = (x1, y1, x2, y2)
            
            # Save cropped image temporarily for debugging/serving
            crop_path = os.path.join(output_folder, "plate_crop.jpg")
            cv2.imwrite(crop_path, plate_img)
            print(f"Plate cropped and saved to {crop_path}", flush=True)
            break # Take the first detected plate
        if plate_img is not None:
            break

    if plate_img is None:
        print("No plate detected by YOLO.", flush=True)
        return {
            "status": "no_plate_detected",
            "message": "No number plate detected by YOLO",
            "metrics": {
                "yolo_time_ms": yolo_time_ms,
                "total_time_ms": (time.time() - start_time) * 1000
            }
        }

    # PaddleOCR
    print("Running PaddleOCR...", flush=True)
    ocr_start = time.time()
    try:
        # Pass cls=False to avoid keyword argument error in some versions
        ocr_result = ocr.ocr(plate_img, cls=False)
        print("PaddleOCR complete.", flush=True)
    except Exception as e:
        print(f"PaddleOCR Failed: {e}", flush=True)
        import traceback
        traceback.print_exc()
        raise e
    ocr_end = time.time()
    ocr_time_ms = (ocr_end - ocr_start) * 1000
    
    raw_texts = []
    confidences = []
    
    if ocr_result and ocr_result[0]:
        for line in ocr_result[0]:
            print(f"OCR Debug: {line}", flush=True)
            text_detected = line[1][0]
            confidence = line[1][1]
            raw_texts.append(text_detected)
            confidences.append(confidence)
            
    final_plate = extract_indian_number_plate(raw_texts)
    
    avg_conf = sum(confidences) / len(confidences) if confidences else 0.0
    
    total_time_ms = (time.time() - start_time) * 1000

    return {
        "status": "success",
        "final_plate": final_plate,
        "raw_ocr": raw_texts,
        "confidence": avg_conf,
        "bbox": plate_coords,
        "cropped_image_path": "plate_crop.jpg", # Relative to processed folder
        "metrics": {
            "yolo_time_ms": round(yolo_time_ms, 2),
            "ocr_time_ms": round(ocr_time_ms, 2),
            "total_time_ms": round(total_time_ms, 2)
        }
    }

import cv2
import numpy as np
from PIL import Image

def roi_crop(image_path):
    image = cv2.imread(image_path)
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    _, thresh = cv2.threshold(gray, 10, 255, cv2.THRESH_BINARY)
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if contours:
        largest_contour = max(contours, key=cv2.contourArea)
        x, y, w, h = cv2.boundingRect(largest_contour)
        cropped = image[y:y+h, x:x+w]
        return Image.fromarray(cv2.cvtColor(cropped, cv2.COLOR_BGR2RGB))
    return Image.open(image_path)

def segment_lesion(image):
    """
    Segment the lesion using basic thresholding.
    Returns a binary mask where 255 is lesion, 0 is background.
    """
    # Convert PIL to numpy array
    img_np = np.array(image)
    # Convert to grayscale
    gray = cv2.cvtColor(img_np, cv2.COLOR_RGB2GRAY)
    # Apply Gaussian blur to reduce noise
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)
    # Use Otsu's thresholding
    _, mask = cv2.threshold(blurred, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    return mask

def remove_hair(image):
    """
    Remove hair from the image using morphological operations.
    """
    # Convert PIL to numpy array
    img_np = np.array(image)
    # Convert to grayscale
    gray = cv2.cvtColor(img_np, cv2.COLOR_RGB2GRAY)
    # Create a kernel for morphological operations
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (17, 17))
    # Apply blackhat to detect dark regions (hair)
    blackhat = cv2.morphologyEx(gray, cv2.MORPH_BLACKHAT, kernel)
    # Threshold to get hair mask
    _, hair_mask = cv2.threshold(blackhat, 10, 255, cv2.THRESH_BINARY)
    # Inpaint the hair regions
    inpainted = cv2.inpaint(img_np, hair_mask, 1, cv2.INPAINT_TELEA)
    return Image.fromarray(inpainted)

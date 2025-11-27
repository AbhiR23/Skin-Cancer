from fastapi import FastAPI, File, UploadFile, Form
from fastapi.responses import JSONResponse
import torch
from PIL import Image
import io
from src.models.baseline_cnn import BaselineCNN
from src.preprocessing.preprocessing import roi_crop

app = FastAPI()

model = BaselineCNN()
model.load_state_dict(torch.load('models/baseline_cnn.pth'))
model.eval()

@app.post("/predict")
async def predict(file: UploadFile = File(...), age: float = Form(...), sex: str = Form(...), site: str = Form(...)):
    image = Image.open(io.BytesIO(await file.read()))
    cropped = roi_crop(image)  # Assuming roi_crop takes PIL image
    # Process image
    # Predict
    prediction = "MEL"  # Placeholder
    confidence = 0.8
    return {"predicted_class": prediction, "confidence": confidence, "disclaimer": "Not a medical diagnosis"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

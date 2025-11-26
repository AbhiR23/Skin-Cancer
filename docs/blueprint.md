# **App Name**: DermoAI: Advanced Skin Cancer Detection

## Core Features:

- Image Upload & Preprocessing: Upload dermoscopic images, apply ROI cropping to remove dark borders, hair removal (if needed), lesion segmentation to isolate the region of interest, and resizing for EfficientNet and Vision Transformer inputs.
- Metadata Integration: Ingest patient metadata (age, sex, anatomical site) from CSV, preprocess (normalize age, one-hot encode sex and site), and create a metadata vector.
- Deep Learning Models: Train two deep learning models: EfficientNet-B2 (transfer learning) and Vision Transformer (ViT-Base/16). Train a baseline CNN as well, to show that transfer learning with metadata and ensembles is helpful. Each image needs to pass into each of these models in parallel.
- Metadata Fusion: Concatenate EfficientNet/ViT feature vectors with the metadata vector and pass through a final classifier layer for integrated prediction. Make an appropriate architecture selection that leads to fusion with both metadata and each model's features. Include dropouts.
- Ensemble Prediction: Combine predictions from EfficientNet and ViT using a weighted average (α), optimized based on validation metrics. This is achieved through a tuning tool.
- Uncertainty Estimation & OOD Detection: Implement Monte Carlo Dropout to estimate prediction uncertainty. Apply a softmax rejection rule to flag uncertain predictions, prompting the user to seek a dermatologist.
- Explainability with Grad-CAM: Generate Grad-CAM heatmaps to visualize areas of importance for model predictions. Display the heatmaps overlaid on the original image in the webapp. Present uncertainty estimates prominently next to the results and clinical warnings that the tool is not diagnostic and a real doctor is needed. All parts of the prediction use chain-of-thought prompting techniques, with a tool, to produce more explainable results.

## Style Guidelines:

- Primary color: Deep sky blue (#00BFFF), reflecting reliability and clinical precision.
- Background color: Light gray (#F0F0F0), creating a clean, professional feel.
- Accent color: Coral (#FF8069), used for call-to-action buttons and error/warning messages.
- Body and headline font: 'Inter', sans-serif, for a clean, modern, easily readable interface.
- Use 16px as base font size for improved accessibility.
- Use simple, clear icons from a consistent set (e.g., Material Design Icons) to represent actions and data points.
- Implement a clean, responsive layout using Bootstrap or a similar framework, ensuring the application is usable on various screen sizes.
- Use subtle transitions and animations to provide feedback to user interactions without being distracting.
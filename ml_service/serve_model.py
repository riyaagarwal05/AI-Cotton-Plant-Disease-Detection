import io
import json
import numpy as np
from PIL import Image
from flask import Flask, request, jsonify
import tensorflow as tf
from logger import setup_logger

logger = setup_logger(__name__)

IMG_SIZE = (224, 224)

app = Flask(__name__)

logger.info("Initializing ML Service - Loading model and class indices")

# Load model & class mapping
try:
    model = tf.keras.models.load_model(
        "saved_model/cotton_leaf_model.keras",
        compile=False,  # we only need it for inference
    )
    logger.info("Model loaded successfully")
except Exception as e:
    logger.error(f"Failed to load model: {str(e)}")
    raise

try:
    with open("saved_model/class_indices.json") as f:
        class_indices = json.load(f)
    logger.info(f"Class indices loaded: {list(class_indices.keys())}")
except Exception as e:
    logger.error(f"Failed to load class indices: {str(e)}")
    raise

idx_to_class = {v: k for k, v in class_indices.items()}


@app.route("/predict", methods=["POST"])
def predict():
  try:
    if "image" not in request.files:
      logger.warning("Prediction request missing image field")
      return jsonify({"error": "No image field"}), 400

    file = request.files["image"]
    logger.info(f"Processing image: {file.filename}")
    
    img_bytes = file.read()
    img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
    img = img.resize(IMG_SIZE)
    logger.debug(f"Image resized to {IMG_SIZE}")

    arr = np.array(img, dtype=np.float32)  # no /255 here
    arr = np.expand_dims(arr, axis=0)
    preds = model.predict(arr)[0]
    pred_idx = int(np.argmax(preds))
    pred_label = idx_to_class[pred_idx]
    confidence = float(np.max(preds))

    logger.info(f"Prediction complete: label={pred_label}, confidence={confidence:.4f}")

    return jsonify({
        "label": pred_label,
        "confidence": confidence
    })
  except Exception as e:
    logger.error(f"Error during prediction: {str(e)}")
    return jsonify({"error": "Prediction failed"}), 500


if __name__ == "__main__":
  logger.info("Starting ML Service on 0.0.0.0:5001")
  app.run(host="0.0.0.0", port=5001)

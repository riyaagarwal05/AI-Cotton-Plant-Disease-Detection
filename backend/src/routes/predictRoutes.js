import express from "express";
import multer from "multer";
import fetch from "node-fetch";
import FormData from "form-data";
import { auth } from "../middleware/auth.js";
import Prediction from "../models/Prediction.js";
import logger from "../utils/logger.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/", auth, upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      logger.warn(
        `Prediction failed: No image provided for user ${req.user.id}`
      );
      return res.status(400).json({ message: "No image provided" });
    }

    logger.info(
      `Processing prediction for user ${req.user.id}, file: ${req.file.originalname}`
    );

    const mlUrl = process.env.ML_SERVICE_URL || "http://localhost:5001/predict";

    const formData = new FormData();
    formData.append("image", req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    const response = await fetch(mlUrl, {
      method: "POST",
      body: formData,
      headers: formData.getHeaders(),
    });

    if (!response.ok) {
      const text = await response.text();
      logger.error(`ML service error: ${text}`);
      return res.status(500).json({ message: "ML service failed" });
    }

    const data = await response.json();
    const { label, confidence } = data;

    logger.debug(
      `ML model prediction: label=${label}, confidence=${confidence}`
    );

    const prediction = await Prediction.create({
      user: req.user.id,
      label,
      confidence,
    });

    logger.info(
      `Prediction saved for user ${req.user.id}: ${label} (confidence: ${confidence})`
    );

    res.json({
      prediction: {
        id: prediction._id,
        label,
        confidence,
        createdAt: prediction.createdAt,
      },
    });
  } catch (err) {
    logger.error(`Prediction error: ${err.message}`);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/", auth, async (req, res) => {
  try {
    logger.info(`Fetching prediction history for user ${req.user.id}`);

    const history = await Prediction.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(10);

    logger.debug(
      `Retrieved ${history.length} predictions for user ${req.user.id}`
    );

    res.json({ history });
  } catch (err) {
    logger.error(`History fetch error: ${err.message}`);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import predictRoutes from "./routes/predictRoutes.js";
import logger from "./utils/logger.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

logger.info("Initializing Cotton Disease Detection API");

connectDB();

app.get("/", (_req, res) => {
  logger.info("Health check endpoint called");
  res.send("Cotton Disease Detection API running");
});

app.use("/api/auth", authRoutes);
app.use("/api/predict", predictRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  logger.info(`Backend running on port ${PORT}`);
});

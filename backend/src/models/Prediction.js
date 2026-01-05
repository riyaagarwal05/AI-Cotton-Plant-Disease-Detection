import mongoose from "mongoose";

const predictionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    label: { type: String, required: true },
    confidence: { type: Number, required: true },
    imageUrl: { type: String }
  },
  { timestamps: true }
);

export default mongoose.model("Prediction", predictionSchema);

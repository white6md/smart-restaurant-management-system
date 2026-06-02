import mongoose from "mongoose";

const tableSchema = new mongoose.Schema(
  {
    number: { type: String, required: true, unique: true },
    capacity: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ["available", "occupied", "reserved", "cleaning"],
      default: "available"
    },
    qrCode: String,
    qrToken: { type: String, required: true, unique: true }
  },
  { timestamps: true }
);

export default mongoose.model("Table", tableSchema);

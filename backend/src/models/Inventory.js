import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    unit: { type: String, required: true },
    quantity: { type: Number, default: 0, min: 0 },
    lowStockThreshold: { type: Number, default: 10, min: 0 },
    supplier: String
  },
  { timestamps: true }
);

inventorySchema.virtual("isLowStock").get(function isLowStock() {
  return this.quantity <= this.lowStockThreshold;
});

inventorySchema.set("toJSON", { virtuals: true });

export default mongoose.model("Inventory", inventorySchema);

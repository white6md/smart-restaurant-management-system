import { body } from "express-validator";
import Inventory from "../models/Inventory.js";
import Notification from "../models/Notification.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const inventoryRules = [
  body("name").notEmpty().withMessage("Vui lòng nhập tên nguyên liệu"),
  body("unit").notEmpty().withMessage("Vui lòng nhập đơn vị")
];

export const listInventory = asyncHandler(async (_req, res) => {
  res.json(await Inventory.find().sort("name"));
});

export const createInventory = asyncHandler(async (req, res) => {
  res.status(201).json(await Inventory.create(req.body));
});

export const updateInventory = asyncHandler(async (req, res) => {
  const item = await Inventory.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!item) throw new ApiError(404, "Không tìm thấy nguyên liệu");
  if (item.quantity <= item.lowStockThreshold) {
    await Notification.create({ title: "Sắp hết hàng", message: `${item.name} sắp hết trong kho`, type: "inventory" });
  }
  res.json(item);
});

import { body } from "express-validator";
import Category from "../models/Category.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { logActivity } from "../services/activity.service.js";

export const categoryRules = [body("name").notEmpty().withMessage("Vui lòng nhập tên danh mục")];

export const listCategories = asyncHandler(async (_req, res) => {
  res.json(await Category.find().sort("name"));
});

export const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  await logActivity({ actor: req.user?._id, action: "category.create", entity: "Category", entityId: category._id });
  res.status(201).json(category);
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!category) throw new ApiError(404, "Không tìm thấy danh mục");
  await logActivity({ actor: req.user?._id, action: "category.update", entity: "Category", entityId: category._id });
  res.json(category);
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new ApiError(404, "Không tìm thấy danh mục");
  await logActivity({ actor: req.user?._id, action: "category.delete", entity: "Category", entityId: category._id });
  res.status(204).end();
});

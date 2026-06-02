import { body } from "express-validator";
import User from "../models/User.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { logActivity } from "../services/activity.service.js";

export const userRules = [
  body("name").notEmpty().withMessage("Vui lòng nhập họ tên"),
  body("email").isEmail().withMessage("Email không hợp lệ"),
  body("role").isIn(["admin", "manager", "staff"]).withMessage("Vai trò không hợp lệ")
];

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select("-password").sort("-createdAt");
  res.json(users);
});

export const createUser = asyncHandler(async (req, res) => {
  const user = await User.create(req.body);
  await logActivity({ actor: req.user._id, action: "user.create", entity: "User", entityId: user._id });
  res.status(201).json(await User.findById(user._id).select("-password"));
});

export const updateUser = asyncHandler(async (req, res) => {
  const allowed = ["name", "email", "role", "phone", "isActive"];
  const payload = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  const user = await User.findByIdAndUpdate(req.params.id, payload, { new: true }).select("-password");
  if (!user) throw new ApiError(404, "Không tìm thấy người dùng");
  await logActivity({ actor: req.user._id, action: "user.update", entity: "User", entityId: user._id });
  res.json(user);
});

export const toggleUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, "Không tìm thấy người dùng");
  if (user.role === "admin") throw new ApiError(400, "Không thể khóa tài khoản quản trị");
  user.isActive = !user.isActive;
  await user.save();
  await logActivity({ actor: req.user._id, action: "user.toggle", entity: "User", entityId: user._id });
  res.json({ id: user._id, isActive: user.isActive });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, "Không tìm thấy người dùng");
  if (user.role === "admin") throw new ApiError(400, "Không thể xóa tài khoản quản trị");

  await user.deleteOne();
  await logActivity({ actor: req.user._id, action: "user.delete", entity: "User", entityId: user._id });
  res.status(204).end();
});

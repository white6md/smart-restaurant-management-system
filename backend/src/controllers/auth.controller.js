import { body } from "express-validator";
import User from "../models/User.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { signToken } from "../utils/jwt.js";

export const loginRules = [
  body("email").isEmail().withMessage("Email không hợp lệ"),
  body("password").notEmpty().withMessage("Vui lòng nhập mật khẩu")
];

export const profileRules = [
  body("name").notEmpty().withMessage("Vui lòng nhập họ tên"),
  body("email").isEmail().withMessage("Email không hợp lệ")
];

export const passwordRules = [
  body("currentPassword").notEmpty().withMessage("Vui lòng nhập mật khẩu hiện tại"),
  body("newPassword").isLength({ min: 6 }).withMessage("Mật khẩu mới phải có ít nhất 6 ký tự")
];

export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select("+password");
  if (!user || !(await user.matchPassword(req.body.password))) {
    throw new ApiError(401, "Email hoặc mật khẩu không đúng");
  }
  if (!user.isActive) throw new ApiError(403, "Tài khoản đã bị khóa");

  const token = signToken(user);
  const safeUser = await User.findById(user._id).select("-password");
  res.json({ token, user: safeUser });
});

export const me = asyncHandler(async (req, res) => {
  res.json(req.user);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const existing = await User.findOne({ email: req.body.email, _id: { $ne: req.user._id } });
  if (existing) throw new ApiError(400, "Email đã được sử dụng");

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name: req.body.name, email: req.body.email },
    { new: true }
  ).select("-password");
  res.json(user);
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+password");
  if (!user || !(await user.matchPassword(req.body.currentPassword))) {
    throw new ApiError(400, "Mật khẩu hiện tại không đúng");
  }

  user.password = req.body.newPassword;
  await user.save();
  res.json({ message: "Đổi mật khẩu thành công" });
});

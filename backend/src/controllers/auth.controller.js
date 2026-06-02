import { body } from "express-validator";
import User from "../models/User.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { signToken } from "../utils/jwt.js";

export const loginRules = [
  body("email").isEmail().withMessage("Email không hợp lệ"),
  body("password").notEmpty().withMessage("Vui lòng nhập mật khẩu")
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

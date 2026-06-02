import { ApiError } from "../utils/apiError.js";
import { verifyToken } from "../utils/jwt.js";
import User from "../models/User.js";

export async function protect(req, _res, next) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.split(" ")[1] : null;
  if (!token) return next(new ApiError(401, "Vui lòng đăng nhập"));

  try {
    const payload = verifyToken(token);
    const user = await User.findById(payload.id).select("-password");
    if (!user || !user.isActive) return next(new ApiError(401, "Tài khoản không khả dụng"));
    req.user = user;
    next();
  } catch {
    next(new ApiError(401, "Token không hợp lệ hoặc đã hết hạn"));
  }
}

export function authorize(...roles) {
  return (req, _res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, "Bạn không có quyền thực hiện thao tác này"));
    }
    next();
  };
}

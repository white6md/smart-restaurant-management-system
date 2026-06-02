export function notFound(req, _res, next) {
  const error = new Error(`Không tìm thấy đường dẫn: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || "Lỗi hệ thống",
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack })
  });
}

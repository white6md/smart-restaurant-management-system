export function pagination(req) {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 100);
  return { page, limit, skip: (page - 1) * limit };
}

export function regex(value) {
  return { $regex: value, $options: "i" };
}

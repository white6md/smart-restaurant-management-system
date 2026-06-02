import { body } from "express-validator";
import MenuItem from "../models/MenuItem.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { pagination, regex } from "../utils/query.js";
import { logActivity } from "../services/activity.service.js";

export const menuRules = [
  body("name").notEmpty().withMessage("Vui lòng nhập tên món"),
  body("price").isFloat({ min: 0 }).withMessage("Giá phải lớn hơn hoặc bằng 0"),
  body("category").notEmpty().withMessage("Vui lòng chọn danh mục")
];

function imageUrl(req) {
  return req.file ? `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}` : req.body.image;
}

export const listMenu = asyncHandler(async (req, res) => {
  const { page, limit, skip } = pagination(req);
  const filter = {};
  if (req.query.search) filter.$or = [{ name: regex(req.query.search) }, { description: regex(req.query.search) }];
  if (req.query.category) filter.category = req.query.category;
  if (req.query.available) filter.isAvailable = req.query.available === "true";

  const [items, total] = await Promise.all([
    MenuItem.find(filter).populate("category").sort("-createdAt").skip(skip).limit(limit),
    MenuItem.countDocuments(filter)
  ]);
  res.json({ data: items, meta: { page, limit, total, pages: Math.ceil(total / limit) } });
});

export const createMenuItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.create({ ...req.body, image: imageUrl(req) });
  await logActivity({ actor: req.user._id, action: "menu.create", entity: "MenuItem", entityId: item._id });
  res.status(201).json(await item.populate("category"));
});

export const updateMenuItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findByIdAndUpdate(
    req.params.id,
    { ...req.body, ...(imageUrl(req) && { image: imageUrl(req) }) },
    { new: true }
  ).populate("category");
  if (!item) throw new ApiError(404, "Không tìm thấy món ăn");
  await logActivity({ actor: req.user._id, action: "menu.update", entity: "MenuItem", entityId: item._id });
  res.json(item);
});

export const deleteMenuItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findByIdAndDelete(req.params.id);
  if (!item) throw new ApiError(404, "Không tìm thấy món ăn");
  await logActivity({ actor: req.user._id, action: "menu.delete", entity: "MenuItem", entityId: item._id });
  res.status(204).end();
});

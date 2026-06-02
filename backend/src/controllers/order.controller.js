import { body } from "express-validator";
import MenuItem from "../models/MenuItem.js";
import Order from "../models/Order.js";
import Table from "../models/Table.js";
import Notification from "../models/Notification.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { emitToStaff, emitToTable } from "../socket/index.js";
import { logActivity } from "../services/activity.service.js";

export const orderRules = [
  body("table").notEmpty().withMessage("Vui lòng chọn bàn"),
  body("items").isArray({ min: 1 }).withMessage("Vui lòng chọn ít nhất một món")
];

async function buildItems(items) {
  const menuItems = await MenuItem.find({ _id: { $in: items.map((item) => item.menuItem) }, isAvailable: true });
  const map = new Map(menuItems.map((item) => [String(item._id), item]));

  return items.map((item) => {
    const menuItem = map.get(String(item.menuItem));
    if (!menuItem) throw new ApiError(400, "Một hoặc nhiều món hiện không còn bán");
    return {
      menuItem: menuItem._id,
      name: menuItem.name,
      price: menuItem.price,
      quantity: item.quantity,
      note: item.note
    };
  });
}

export const listOrders = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.table) filter.table = req.query.table;
  if (req.query.history === "true") {
    filter.createdAt = { $gte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) };
  } else {
    filter.status = filter.status || { $ne: "paid" };
  }
  const orders = await Order.find(filter).populate("table").sort("-createdAt").limit(100);
  res.json(orders);
});

export const createOrder = asyncHandler(async (req, res) => {
  const table = await Table.findById(req.body.table);
  if (!table) throw new ApiError(404, "Không tìm thấy bàn");
  if (req.body.token && table.qrToken !== req.body.token) throw new ApiError(403, "Mã bàn không hợp lệ");

  const items = await buildItems(req.body.items);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const order = await Order.create({
    table: table._id,
    items,
    totalPrice,
    customerName: req.body.customerName,
    note: req.body.note,
    createdBy: req.user?._id
  });

  table.status = "occupied";
  await table.save();
  await Notification.create({ title: "Đơn mới", message: `Bàn ${table.number} vừa gửi đơn mới`, type: "order" });
  await logActivity({ actor: req.user?._id, action: "order.create", entity: "Order", entityId: order._id });

  const populated = await order.populate("table");
  emitToStaff("order:new", populated);
  emitToTable(table._id, "order:update", populated);
  res.status(201).json(populated);
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate("table");
  if (!order) throw new ApiError(404, "Không tìm thấy đơn hàng");
  order.status = req.body.status;
  await order.save();

  await logActivity({ actor: req.user._id, action: "order.status", entity: "Order", entityId: order._id, meta: { status: order.status } });
  emitToStaff("order:update", order);
  emitToTable(order.table._id, "order:update", order);
  res.json(order);
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate("table");
  if (!order) throw new ApiError(404, "Không tìm thấy đơn hàng");
  res.json(order);
});

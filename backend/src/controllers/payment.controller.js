import { body } from "express-validator";
import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import Table from "../models/Table.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { emitToStaff, emitToTable } from "../socket/index.js";
import { logActivity } from "../services/activity.service.js";

export const paymentRules = [
  body("order").notEmpty().withMessage("Vui lòng chọn đơn hàng"),
  body("method").equals("cash").withMessage("Chỉ hỗ trợ thanh toán tiền mặt")
];

export const listPayments = asyncHandler(async (_req, res) => {
  res.json(await Payment.find().populate("order handledBy").sort("-createdAt").limit(100));
});

export const createPayment = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.body.order);
  if (!order) throw new ApiError(404, "Không tìm thấy đơn hàng");

  const payment = await Payment.create({
    order: order._id,
    amount: order.totalPrice,
    method: req.body.method,
    handledBy: req.user._id
  });

  order.status = "paid";
  await order.save();
  await Table.findByIdAndUpdate(order.table, { status: "cleaning" });
  await logActivity({ actor: req.user._id, action: "payment.create", entity: "Payment", entityId: payment._id });
  const populated = await order.populate("table");
  emitToStaff("payment:new", payment);
  emitToTable(populated.table._id, "order:update", populated);
  res.status(201).json(payment);
});

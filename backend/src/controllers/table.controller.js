import crypto from "crypto";
import QRCode from "qrcode";
import { body } from "express-validator";
import Table from "../models/Table.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { logActivity } from "../services/activity.service.js";

export const tableRules = [
  body("capacity").isInt({ min: 1 }).withMessage("Sức chứa phải từ 1 trở lên")
];

async function withQr(table, req) {
  const url = `${req.headers.origin || "http://localhost:3000"}/qr/${table._id}?token=${table.qrToken}`;
  table.qrCode = await QRCode.toDataURL(url);
  return table.save();
}

export const listTables = asyncHandler(async (_req, res) => {
  res.json(await Table.find().sort("number"));
});

export const createTable = asyncHandler(async (req, res) => {
  const tables = await Table.find().select("number").lean();
  const maxNumber = tables.reduce((max, table) => {
    const number = Number.parseInt(table.number, 10);
    return Number.isNaN(number) ? max : Math.max(max, number);
  }, 0);
  const table = await Table.create({ capacity: req.body.capacity, number: String(maxNumber + 1), qrToken: crypto.randomUUID() });
  await withQr(table, req);
  await logActivity({ actor: req.user._id, action: "table.create", entity: "Table", entityId: table._id });
  res.status(201).json(table);
});

export const updateTable = asyncHandler(async (req, res) => {
  const table = await Table.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!table) throw new ApiError(404, "Không tìm thấy bàn");
  await logActivity({ actor: req.user._id, action: "table.update", entity: "Table", entityId: table._id });
  res.json(table);
});

export const deleteTable = asyncHandler(async (req, res) => {
  const table = await Table.findByIdAndDelete(req.params.id);
  if (!table) throw new ApiError(404, "Không tìm thấy bàn");
  await logActivity({ actor: req.user._id, action: "table.delete", entity: "Table", entityId: table._id });
  res.status(204).end();
});

export const getPublicTable = asyncHandler(async (req, res) => {
  const table = await Table.findById(req.params.id);
  if (!table || table.qrToken !== req.query.token) throw new ApiError(404, "Không tìm thấy bàn");
  res.json(table);
});

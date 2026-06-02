import dotenv from "dotenv";
import QRCode from "qrcode";
import { connectDB } from "../config/db.js";
import Table from "../models/Table.js";

dotenv.config();

const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";

async function run() {
  await connectDB();
  const tables = await Table.find();

  await Promise.all(tables.map(async (table) => {
    const url = `${clientUrl}/qr/${table._id}?token=${table.qrToken}`;
    table.qrCode = await QRCode.toDataURL(url);
    await table.save();
  }));

  console.log(`Đã cập nhật QR cho ${tables.length} bàn bằng URL: ${clientUrl}`);
  process.exit(0);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});

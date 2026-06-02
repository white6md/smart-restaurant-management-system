import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import MenuItem from "../models/MenuItem.js";

dotenv.config();

const publicUrl = process.env.API_PUBLIC_URL || `http://localhost:${process.env.PORT || 5000}`;

async function run() {
  await connectDB();
  const items = await MenuItem.find({ image: { $regex: "/uploads/" } });

  await Promise.all(items.map(async (item) => {
    const filename = item.image.split("/uploads/").pop();
    if (!filename) return;
    item.image = `${publicUrl}/uploads/${filename}`;
    await item.save();
  }));

  console.log(`Đã cập nhật ảnh cho ${items.length} món bằng URL: ${publicUrl}`);
  process.exit(0);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});

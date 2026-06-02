import crypto from "crypto";
import QRCode from "qrcode";
import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";
import Category from "../models/Category.js";
import MenuItem from "../models/MenuItem.js";
import Table from "../models/Table.js";
import Inventory from "../models/Inventory.js";
import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import ActivityLog from "../models/ActivityLog.js";
import Notification from "../models/Notification.js";
import { menuCategories, menuItems } from "./menuData.js";

dotenv.config();

const baseUrl = process.env.API_PUBLIC_URL || `http://localhost:${process.env.PORT || 5000}`;
const uploadUrl = (filename) => `${baseUrl}/uploads/${filename}`;

async function run() {
  await connectDB();
  await Promise.all([
    User.deleteMany(),
    Category.deleteMany(),
    MenuItem.deleteMany(),
    Table.deleteMany(),
    Inventory.deleteMany(),
    Order.deleteMany(),
    Payment.deleteMany(),
    ActivityLog.deleteMany(),
    Notification.deleteMany()
  ]);

  const [admin, manager, staff] = await User.create([
    { name: "Quản trị SmartBite", email: "admin@smartbite.local", password: "password123", role: "admin" },
    { name: "Quản lý nhà hàng", email: "manager@smartbite.local", password: "password123", role: "manager" },
    { name: "Nhân viên phục vụ", email: "staff@smartbite.local", password: "password123", role: "staff" }
  ]);

  const createdCategories = await Category.create(menuCategories.map(({ name, description }) => ({ name, description })));
  const categoryMap = new Map(menuCategories.map((category, index) => [category.key, createdCategories[index]._id]));

  const menu = await MenuItem.create([
    ...menuItems.map((item) => ({
      name: item.name,
      description: item.description,
      price: item.price,
      category: categoryMap.get(item.category),
      image: uploadUrl(item.image),
      isAvailable: true
    }))
  ]);

  const tables = await Promise.all(
    [2, 2, 4, 4, 6, 8].map(async (capacity, index) => {
      const table = new Table({ number: String(index + 1), capacity, qrToken: crypto.randomUUID(), status: index < 2 ? "occupied" : "available" });
      table.qrCode = await QRCode.toDataURL(`${process.env.CLIENT_URL || "http://localhost:3000"}/qr/${table._id}?token=${table.qrToken}`);
      return table.save();
    })
  );

  await Inventory.create([
    { name: "Đùi gà", unit: "kg", quantity: 18, lowStockThreshold: 5, supplier: "Fresh Farm" },
    { name: "Bánh phở", unit: "kg", quantity: 8, lowStockThreshold: 10, supplier: "Noodle Co" },
    { name: "Xoài xay", unit: "lít", quantity: 6, lowStockThreshold: 4, supplier: "Tropical Supply" }
  ]);

  const orders = await Order.create([
    {
      table: tables[0]._id,
      items: [{ menuItem: menu[0]._id, name: menu[0].name, price: menu[0].price, quantity: 2 }],
      totalPrice: menu[0].price * 2,
      status: "paid",
      createdBy: staff._id
    },
    {
      table: tables[1]._id,
      items: [{ menuItem: menu[1]._id, name: menu[1].name, price: menu[1].price, quantity: 1 }, { menuItem: menu[8]._id, name: menu[8].name, price: menu[8].price, quantity: 2 }],
      totalPrice: menu[1].price + menu[8].price * 2,
      status: "preparing",
      createdBy: staff._id
    }
  ]);

  await Payment.create({ order: orders[0]._id, amount: orders[0].totalPrice, method: "cash", handledBy: staff._id });
  await ActivityLog.create({ actor: admin._id, action: "seed.run", entity: "Hệ thống" });

  console.log("Đã khởi tạo dữ liệu mẫu");
  console.log("admin@smartbite.local / password123");
  console.log("manager@smartbite.local / password123");
  console.log("staff@smartbite.local / password123");
  process.exit(0);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});

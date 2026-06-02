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

dotenv.config();

const image = (name) => `https://images.unsplash.com/photo-1546069901-${name}?auto=format&fit=crop&w=900&q=80`;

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

  const [mains, drinks, desserts] = await Category.create([
    { name: "Món chính", description: "Các món ăn chính cho bữa trưa và bữa tối" },
    { name: "Đồ uống", description: "Cà phê, trà, nước ép và đồ uống đặc biệt" },
    { name: "Tráng miệng", description: "Các món ngọt dùng sau bữa ăn" }
  ]);

  const menu = await MenuItem.create([
    { name: "Cơm gà sả nướng", description: "Gà nướng sả, cơm thơm, rau ăn kèm", price: 9.5, category: mains._id, image: image("4f5d36e68fce") },
    { name: "Phở bò", description: "Nước dùng hầm chậm, bánh phở, rau thơm", price: 10.75, category: mains._id, image: image("cc3a8f67e8d4") },
    { name: "Trà xoài đá", description: "Trà đen, xoài, chanh tươi", price: 3.25, category: drinks._id, image: image("5c9f4a5eec20") },
    { name: "Panna cotta dừa", description: "Kem dừa, chanh dây, bạc hà", price: 4.5, category: desserts._id, image: image("412d4a5a279a") }
  ]);

  const tables = await Promise.all(
    [2, 2, 4, 4, 6, 8].map(async (capacity, index) => {
      const table = new Table({ number: String(index + 1), capacity, qrToken: crypto.randomUUID(), status: index < 2 ? "occupied" : "available" });
      table.qrCode = await QRCode.toDataURL(`http://localhost:3000/qr/${table._id}?token=${table.qrToken}`);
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
      totalPrice: 19,
      status: "paid",
      createdBy: staff._id
    },
    {
      table: tables[1]._id,
      items: [{ menuItem: menu[1]._id, name: menu[1].name, price: menu[1].price, quantity: 1 }, { menuItem: menu[2]._id, name: menu[2].name, price: menu[2].price, quantity: 2 }],
      totalPrice: 17.25,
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

import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import Category from "../models/Category.js";
import MenuItem from "../models/MenuItem.js";
import { menuCategories, menuItems } from "./menuData.js";

dotenv.config();

const baseUrl = process.env.API_PUBLIC_URL || `http://localhost:${process.env.PORT || 5000}`;
const uploadUrl = (filename) => `${baseUrl}/uploads/${filename}`;

async function run() {
  await connectDB();
  await Promise.all([Category.deleteMany(), MenuItem.deleteMany()]);

  const createdCategories = await Category.create(menuCategories.map(({ name, description }) => ({ name, description })));
  const categoryMap = new Map(menuCategories.map((category, index) => [category.key, createdCategories[index]._id]));

  await MenuItem.create(
    menuItems.map((item) => ({
      name: item.name,
      description: item.description,
      price: item.price,
      category: categoryMap.get(item.category),
      image: uploadUrl(item.image),
      isAvailable: true
    }))
  );

  console.log(`Đã reset thực đơn: ${createdCategories.length} danh mục, ${menuItems.length} món`);
  process.exit(0);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});

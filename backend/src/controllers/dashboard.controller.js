import MenuItem from "../models/MenuItem.js";
import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import Table from "../models/Table.js";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const dashboard = asyncHandler(async (_req, res) => {
  const [revenue, totalOrders, totalUsers, recentOrders, bestSelling, revenueChart, busyTables] = await Promise.all([
    Payment.aggregate([{ $match: { status: "completed" } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
    Order.countDocuments(),
    User.countDocuments(),
    Order.find().populate("table").sort("-createdAt").limit(8),
    Order.aggregate([
      { $unwind: "$items" },
      { $group: { _id: "$items.menuItem", name: { $first: "$items.name" }, quantity: { $sum: "$items.quantity" }, revenue: { $sum: { $multiply: ["$items.quantity", "$items.price"] } } } },
      { $sort: { quantity: -1 } },
      { $limit: 5 }
    ]),
    Payment.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, revenue: { $sum: "$amount" } } },
      { $sort: { _id: 1 } },
      { $limit: 30 }
    ]),
    Order.aggregate([
      { $group: { _id: "$table", orders: { $sum: 1 } } },
      { $sort: { orders: -1 } },
      { $limit: 5 },
      { $lookup: { from: "tables", localField: "_id", foreignField: "_id", as: "table" } },
      { $unwind: "$table" }
    ])
  ]);

  res.json({
    totalRevenue: revenue[0]?.total || 0,
    totalOrders,
    totalUsers,
    menuItems: await MenuItem.countDocuments(),
    activeTables: await Table.countDocuments({ status: "occupied" }),
    bestSelling,
    recentOrders,
    revenueChart: revenueChart.map((item) => ({ date: item._id, revenue: item.revenue })),
    busyTables
  });
});

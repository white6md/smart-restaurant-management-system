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

function getRevenueRange(period, value) {
  const now = new Date();
  if (period === "day") {
    const date = value || now.toISOString().slice(0, 10);
    const start = new Date(`${date}T00:00:00.000Z`);
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 1);
    return { start, end, groupFormat: "%H:00", label: date };
  }

  if (period === "year") {
    const year = Number(value || now.getUTCFullYear());
    const start = new Date(Date.UTC(year, 0, 1));
    const end = new Date(Date.UTC(year + 1, 0, 1));
    return { start, end, groupFormat: "%Y-%m", label: String(year) };
  }

  const monthValue = value || now.toISOString().slice(0, 7);
  const [year, month] = monthValue.split("-").map(Number);
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));
  return { start, end, groupFormat: "%Y-%m-%d", label: monthValue };
}

export const revenueReport = asyncHandler(async (req, res) => {
  const period = ["day", "month", "year"].includes(req.query.period) ? req.query.period : "month";
  const { start, end, groupFormat, label } = getRevenueRange(period, req.query.value);
  const match = { status: "completed", createdAt: { $gte: start, $lt: end } };

  const [summary, series, payments] = await Promise.all([
    Payment.aggregate([
      { $match: match },
      { $group: { _id: null, totalRevenue: { $sum: "$amount" }, totalPayments: { $sum: 1 } } }
    ]),
    Payment.aggregate([
      { $match: match },
      { $group: { _id: { $dateToString: { format: groupFormat, date: "$createdAt" } }, revenue: { $sum: "$amount" }, payments: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]),
    Payment.find(match)
      .populate({ path: "order", populate: { path: "table" } })
      .populate("handledBy", "name email")
      .sort("-createdAt")
      .limit(200)
  ]);

  const totalRevenue = summary[0]?.totalRevenue || 0;
  const totalPayments = summary[0]?.totalPayments || 0;

  res.json({
    period,
    label,
    totalRevenue,
    totalPayments,
    averageRevenue: totalPayments ? Math.round(totalRevenue / totalPayments) : 0,
    series: series.map((item) => ({ label: item._id, revenue: item.revenue, payments: item.payments })),
    payments
  });
});

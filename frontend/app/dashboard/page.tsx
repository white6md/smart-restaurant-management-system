"use client";

import { useEffect, useState } from "react";
import { DollarSign, ShoppingBag, Table2, Utensils, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/services/api";
import { useAuth } from "@/store/auth";
import type { Order } from "@/types";

type Dashboard = {
  totalRevenue: number;
  totalOrders: number;
  totalUsers: number;
  menuItems: number;
  activeTables: number;
  bestSelling: { name: string; quantity: number; revenue: number }[];
  recentOrders: Order[];
  revenueChart: { date: string; revenue: number }[];
};

export default function DashboardPage() {
  const { token, hydrate } = useAuth();
  const [data, setData] = useState<Dashboard | null>(null);

  useEffect(() => hydrate(), [hydrate]);
  useEffect(() => {
    if (token) api<Dashboard>("/dashboard", { token }).then(setData).catch(() => null);
  }, [token]);

  return (
    <AppShell>
      <PageHeader title="Tổng quan" subtitle="Theo dõi doanh thu, số đơn, món bán chạy và hoạt động phục vụ gần đây." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Doanh thu" value={`$${(data?.totalRevenue || 0).toFixed(2)}`} icon={DollarSign} />
        <StatCard label="Đơn hàng" value={data?.totalOrders || 0} icon={ShoppingBag} />
        <StatCard label="Người dùng" value={data?.totalUsers || 0} icon={Users} />
        <StatCard label="Món ăn" value={data?.menuItems || 0} icon={Utensils} />
        <StatCard label="Bàn đang dùng" value={data?.activeTables || 0} icon={Table2} />
      </div>
      <div className="mt-6 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="Biểu đồ doanh thu">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.revenueChart || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="revenue" fill="#2f8f72" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Món bán chạy">
          <div className="space-y-3">
            {(data?.bestSelling || []).map((item) => (
              <div key={item.name} className="flex items-center justify-between rounded-md bg-smoke/70 p-3">
                <span className="font-medium">{item.name}</span>
                <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-steel">Đã bán {item.quantity}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <Panel title="Đơn gần đây" className="mt-6">
        <div className="overflow-x-auto">
          <table className="table-clean min-w-[680px]">
            <thead>
              <tr><th className="py-2">Bàn</th><th>Món</th><th>Tổng tiền</th><th>Trạng thái</th><th>Thời gian</th></tr>
            </thead>
            <tbody>
              {(data?.recentOrders || []).map((order) => (
                <tr key={order._id}>
                  <td className="py-3">Bàn {order.table?.number}</td>
                  <td>{order.items.length}</td>
                  <td>${order.totalPrice.toFixed(2)}</td>
                  <td><StatusBadge status={order.status} /></td>
                  <td>{new Date(order.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </AppShell>
  );
}

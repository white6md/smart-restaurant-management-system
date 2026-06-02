"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/Button";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { Select } from "@/components/Input";
import { StatusBadge } from "@/components/StatusBadge";
import { statusLabels } from "@/lib/constants";
import { useSocket } from "@/hooks/useSocket";
import { api } from "@/services/api";
import { useAuth } from "@/store/auth";
import type { Order, OrderStatus } from "@/types";

const statuses: OrderStatus[] = ["pending", "preparing", "ready", "served", "paid", "cancelled"];

export default function KitchenPage() {
  const { token, hydrate } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState("");
  const socket = useSocket({ type: "staff" });

  useEffect(() => hydrate(), [hydrate]);
  async function load() {
    if (token) setOrders(await api<Order[]>(`/orders${filter ? `?status=${filter}` : ""}`, { token }));
  }
  useEffect(() => { load().catch(() => null); }, [token, filter]);

  useEffect(() => {
    socket.on("order:new", (order: Order) => {
      setOrders((value) => [order, ...value]);
      toast.success(`Có đơn mới từ bàn ${order.table.number}`);
    });
    socket.on("order:update", (order: Order) => {
      setOrders((value) => value.map((item) => (item._id === order._id ? order : item)));
    });
    return () => {
      socket.off("order:new");
      socket.off("order:update");
    };
  }, [socket]);

  async function setStatus(order: Order, status: OrderStatus) {
    if (!token) return;
    const updated = await api<Order>(`/orders/${order._id}/status`, { method: "PATCH", token, body: JSON.stringify({ status }) });
    setOrders((value) => value.map((item) => (item._id === updated._id ? updated : item)));
  }

  return (
    <AppShell>
      <PageHeader
        title="Bếp realtime"
        subtitle="Theo dõi đơn mới, cập nhật trạng thái chế biến và gửi thông báo realtime cho từng bàn."
        action={
          <Select className="w-48" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">Tất cả trạng thái</option>
            {statuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}
          </Select>
        }
      />
      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        {orders.map((order) => (
          <Panel key={order._id}>
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold">Bàn {order.table?.number}</h2>
                <p className="text-sm text-slate-600">{new Date(order.createdAt).toLocaleString()}</p>
              </div>
              <StatusBadge status={order.status} />
            </div>
            <div className="space-y-2">
              {order.items.map((item) => (
                <div key={`${item.menuItem}-${item.name}`} className="flex justify-between rounded-md bg-smoke/70 p-3 text-sm">
                  <span>{item.quantity} x {item.name}</span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-col gap-4 border-t border-black/10 pt-4">
              <span className="text-xl font-semibold text-ink">${order.totalPrice.toFixed(2)}</span>
              <div className="flex flex-wrap gap-2">
                {statuses.slice(1, 5).map((status) => (
                  <Button key={status} className="h-9 bg-white px-3 text-ink ring-1 ring-black/10 hover:text-white" onClick={() => setStatus(order, status)}>
                    {statusLabels[status]}
                  </Button>
                ))}
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </AppShell>
  );
}

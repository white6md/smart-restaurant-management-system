"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/Button";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { Select } from "@/components/Input";
import { StatusBadge } from "@/components/StatusBadge";
import { paymentMethodLabels } from "@/lib/constants";
import { api } from "@/services/api";
import { useAuth } from "@/store/auth";
import type { Order, Payment } from "@/types";

export default function PaymentsPage() {
  const { token, hydrate } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [method, setMethod] = useState<"cash" | "card" | "e-wallet">("cash");

  useEffect(() => hydrate(), [hydrate]);
  async function load() {
    if (!token) return;
    const [orderData, paymentData] = await Promise.all([
      api<Order[]>("/orders", { token }),
      api<Payment[]>("/payments", { token })
    ]);
    setOrders(orderData.filter((order) => !["paid", "cancelled"].includes(order.status)));
    setPayments(paymentData);
  }
  useEffect(() => { load().catch(() => null); }, [token]);

  async function pay(order: Order) {
    if (!token) return;
    await api<Payment>("/payments", { method: "POST", token, body: JSON.stringify({ order: order._id, method }) });
    toast.success("Đã thanh toán");
    load();
  }

  return (
    <AppShell>
      <PageHeader title="Thanh toán" subtitle="Xử lý các đơn đang mở và lưu lịch sử thanh toán theo phương thức." />
      <div className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
        <Panel title="Đơn chưa thanh toán">
          <div className="mb-4 max-w-xs">
            <Select value={method} onChange={(e) => setMethod(e.target.value as "cash" | "card" | "e-wallet")}>
              <option value="cash">Tiền mặt</option>
              <option value="card">Thẻ</option>
              <option value="e-wallet">Ví điện tử</option>
            </Select>
          </div>
          <div className="space-y-3">
            {orders.map((order) => (
              <div key={order._id} className="flex flex-col gap-3 rounded-md border border-black/10 bg-smoke/50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold">Bàn {order.table?.number} · ${order.totalPrice.toFixed(2)}</p>
                  <StatusBadge status={order.status} />
                </div>
                <Button onClick={() => pay(order)}>Hoàn tất thanh toán</Button>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Lịch sử thanh toán">
          <div className="space-y-3">
            {payments.map((payment) => (
              <div key={payment._id} className="rounded-md bg-smoke/70 p-3 text-sm">
                <div className="flex justify-between">
                  <span className="font-semibold">{paymentMethodLabels[payment.method] || payment.method}</span>
                  <span>${payment.amount.toFixed(2)}</span>
                </div>
                <p className="mt-1 text-steel">{new Date(payment.createdAt).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </AppShell>
  );
}

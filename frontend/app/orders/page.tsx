"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { CreditCard, Eye, Pencil, RefreshCw, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/Button";
import { Input, Select } from "@/components/Input";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { StatusBadge } from "@/components/StatusBadge";
import { useSocket } from "@/hooks/useSocket";
import { formatCurrency } from "@/lib/format";
import { statusLabels } from "@/lib/constants";
import { api } from "@/services/api";
import { useAuth } from "@/store/auth";
import type { Order, OrderStatus } from "@/types";

const orderStatuses: OrderStatus[] = ["pending", "preparing", "ready", "served", "paid", "cancelled"];
const previewItemLimit = 3;

export default function OrdersPage() {
  const router = useRouter();
  const { token, user, hydrate } = useAuth();
  const socket = useSocket(user?.role === "staff" ? { type: "staff" } : undefined);
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editingStatusOrder, setEditingStatusOrder] = useState<Order | null>(null);
  const [paymentOrder, setPaymentOrder] = useState<Order | null>(null);

  function isVisibleOrder(order: Order) {
    return order.status !== "paid";
  }

  function matchesStatusFilter(order: Order) {
    return isVisibleOrder(order) && (!statusFilter || order.status === statusFilter);
  }

  function matchesSearch(order: Order) {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return true;
    return [
      order.table?.number,
      order.customerName,
      order.note,
      ...order.items.map((item) => item.name),
      ...order.items.map((item) => item.note)
    ].some((value) => value?.toLowerCase().includes(keyword));
  }

  const filteredOrders = orders.filter(matchesSearch);

  useEffect(() => hydrate(), [hydrate]);

  useEffect(() => {
    if (user && user.role !== "staff") router.replace("/dashboard");
  }, [router, user]);

  async function load() {
    if (!token || user?.role !== "staff") return;
    const data = await api<Order[]>(`/orders${statusFilter ? `?status=${statusFilter}` : ""}`, { token });
    setOrders(data.filter(isVisibleOrder));
  }

  useEffect(() => { load().catch(() => null); }, [token, user?.role, statusFilter]);

  useEffect(() => {
    socket.on("order:new", (order: Order) => {
      if (matchesStatusFilter(order)) setOrders((value) => [order, ...value.filter((item) => item._id !== order._id)]);
      toast.success(`Có order mới từ bàn ${order.table?.number}`);
    });
    socket.on("order:update", (order: Order) => {
      setOrders((value) => {
        const remaining = value.filter((item) => item._id !== order._id);
        return matchesStatusFilter(order) ? [order, ...remaining] : remaining;
      });
      setSelectedOrder((selected) => selected?._id === order._id ? order : selected);
      setEditingStatusOrder((selected) => selected?._id === order._id ? order : selected);
      setPaymentOrder((selected) => selected?._id === order._id ? order : selected);
    });
    socket.on("payment:new", (payment: { order?: string | { _id?: string } }) => {
      const orderId = typeof payment?.order === "string" ? payment.order : payment?.order?._id;
      if (!orderId) return;
      setOrders((value) => value.filter((order) => order._id !== orderId));
      load().catch(() => null);
      setSelectedOrder((selected) => selected?._id === orderId ? null : selected);
      setEditingStatusOrder((selected) => selected?._id === orderId ? null : selected);
      setPaymentOrder((selected) => selected?._id === orderId ? null : selected);
    });
    return () => {
      socket.off("order:new");
      socket.off("order:update");
      socket.off("payment:new");
    };
  }, [socket, token, statusFilter]);

  async function updateStatus(order: Order, status: OrderStatus) {
    if (!token || user?.role !== "staff") return;
    const updated = await api<Order>(`/orders/${order._id}/status`, { method: "PATCH", token, body: JSON.stringify({ status }) });
    setOrders((value) => {
      const remaining = value.filter((item) => item._id !== updated._id);
      return matchesStatusFilter(updated) ? [updated, ...remaining] : remaining;
    });
    setSelectedOrder((selected) => selected?._id === updated._id ? updated : selected);
    setEditingStatusOrder(null);
    toast.success("Đã cập nhật trạng thái order");
  }

  async function pay(order: Order) {
    if (!token || user?.role !== "staff") return;
    await api("/payments", { method: "POST", token, body: JSON.stringify({ order: order._id, method: "cash" }) });
    toast.success("Đã thanh toán");
    setOrders((value) => value.filter((item) => item._id !== order._id));
    setSelectedOrder((selected) => selected?._id === order._id ? null : selected);
    setEditingStatusOrder((selected) => selected?._id === order._id ? null : selected);
    setPaymentOrder(null);
  }

  return (
    <AppShell>
      <PageHeader
        title="Đơn hàng"
      />
      <Panel>
        <div className="grid gap-3 lg:grid-cols-[minmax(240px,1fr)_auto] lg:items-end">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-ink">Tìm kiếm:</span>
            <Input placeholder="Tìm theo bàn, món, ghi chú" value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Select className="sm:w-52" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">Tất cả trạng thái</option>
              {orderStatuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}
            </Select>
            <Button type="button" className="w-fit bg-white !text-ink ring-1 ring-black/10 hover:bg-smoke hover:!text-ink" onClick={() => load()}>
              <RefreshCw size={16} /> Tải lại
            </Button>
          </div>
        </div>
      </Panel>
      <div className="mt-5 grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        {filteredOrders.map((order) => (
          <Panel key={order._id} className="flex h-full min-h-[390px] flex-col">
            <div className="flex flex-1 flex-col">
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold">Bàn {order.table?.number}</h2>
                  <p className="text-sm text-slate-600">{new Date(order.createdAt).toLocaleString()}</p>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <div className="space-y-2">
                {order.items.slice(0, previewItemLimit).map((item) => (
                  <div key={`${order._id}-${item.menuItem}-${item.name}`} className="rounded-md bg-smoke/70 p-3 text-sm">
                    <div className="flex justify-between gap-3">
                      <span>{item.quantity} x {item.name}</span>
                      <span className="font-semibold">{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                    {item.note ? <p className="mt-1 text-steel">{item.note}</p> : null}
                  </div>
                ))}
                {order.items.length > previewItemLimit ? (
                  <div className="rounded-md border border-dashed border-black/10 bg-white p-3 text-center text-sm font-medium text-steel">
                    + {order.items.length - previewItemLimit} món khác
                  </div>
                ) : null}
              </div>
              {order.note ? <p className="mt-3 rounded-md bg-amber-50 p-3 text-sm text-amber-800">{order.note}</p> : null}
            </div>
            <div className="mt-auto border-t border-black/10 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">Tổng tiền</span>
                <span className="text-xl font-semibold text-ink">{formatCurrency(order.totalPrice)}</span>
              </div>
              <div className="mt-3 grid gap-2">
                <Button type="button" onClick={() => setSelectedOrder(order)}>
                  <Eye size={16} /> Xem chi tiết
                </Button>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Button
                    type="button"
                    className="bg-white !text-ink ring-1 ring-black/10 hover:bg-smoke hover:!text-ink"
                    disabled={order.status === "paid" || order.status === "cancelled"}
                    onClick={() => setEditingStatusOrder(order)}
                  >
                    <Pencil size={16} /> Chỉnh trạng thái
                  </Button>
                  <Button type="button" disabled={order.status === "paid" || order.status === "cancelled"} onClick={() => setPaymentOrder(order)}>
                    <CreditCard size={16} /> Thanh toán
                  </Button>
                </div>
              </div>
            </div>
          </Panel>
        ))}
      </div>
      {filteredOrders.length === 0 ? (
        <Panel>
          <p className="text-sm text-slate-600">Chưa có order nào phù hợp với bộ lọc hiện tại.</p>
        </Panel>
      ) : null}
      {selectedOrder ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 px-4 py-6">
          <div className="w-full max-w-2xl rounded-lg bg-white p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-ink">Chi tiết order bàn {selectedOrder.table?.number}</h2>
                <p className="text-sm text-slate-600">{new Date(selectedOrder.createdAt).toLocaleString()}</p>
              </div>
              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-steel transition hover:bg-smoke hover:text-ink"
                onClick={() => setSelectedOrder(null)}
                aria-label="Đóng chi tiết order"
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-md bg-smoke p-3">
                <p className="text-sm text-slate-600">Tổng món</p>
                <p className="mt-1 text-xl font-semibold text-ink">{selectedOrder.items.reduce((sum, item) => sum + item.quantity, 0)}</p>
              </div>
              <div className="rounded-md bg-smoke p-3">
                <p className="text-sm text-slate-600">Số tiền</p>
                <p className="mt-1 text-xl font-semibold text-ink">{formatCurrency(selectedOrder.totalPrice)}</p>
              </div>
              <div className="rounded-md bg-smoke p-3">
                <p className="mb-2 text-sm text-slate-600">Trạng thái</p>
                <StatusBadge status={selectedOrder.status} />
              </div>
            </div>
            <div className="mt-4 space-y-2">
              {selectedOrder.items.map((item) => (
                <div key={`${selectedOrder._id}-detail-${item.menuItem}-${item.name}`} className="rounded-md border border-black/10 p-3 text-sm">
                  <div className="flex justify-between gap-3">
                    <span>{item.quantity} x {item.name}</span>
                    <span className="font-semibold">{formatCurrency(item.price * item.quantity)}</span>
                  </div>
                  {item.note ? <p className="mt-1 text-steel">{item.note}</p> : null}
                </div>
              ))}
            </div>
            {selectedOrder.note ? <p className="mt-4 rounded-md bg-amber-50 p-3 text-sm text-amber-800">{selectedOrder.note}</p> : null}
            <div className="mt-4 flex justify-end">
              <Button type="button" className="bg-white !text-ink ring-1 ring-black/10 hover:bg-smoke hover:!text-ink" onClick={() => setSelectedOrder(null)}>
                Đóng
              </Button>
            </div>
          </div>
        </div>
      ) : null}
      {editingStatusOrder ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 px-4 py-6">
          <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-ink">Chỉnh trạng thái bàn {editingStatusOrder.table?.number}</h2>
                <p className="text-sm text-slate-600">Trạng thái hiện tại: {statusLabels[editingStatusOrder.status]}</p>
              </div>
              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-steel transition hover:bg-smoke hover:text-ink"
                onClick={() => setEditingStatusOrder(null)}
                aria-label="Đóng form chỉnh trạng thái"
              >
                <X size={18} />
              </button>
            </div>
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-ink">Trạng thái order:</span>
              <Select value={editingStatusOrder.status} onChange={(e) => updateStatus(editingStatusOrder, e.target.value as OrderStatus)}>
                {orderStatuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}
              </Select>
            </label>
            <div className="mt-4 flex justify-end">
              <Button type="button" className="bg-white !text-ink ring-1 ring-black/10 hover:bg-smoke hover:!text-ink" onClick={() => setEditingStatusOrder(null)}>
                Hủy
              </Button>
            </div>
          </div>
        </div>
      ) : null}
      {paymentOrder ? (
        <div className="fixed inset-0 z-50 bg-ink/40">
          <aside className="ml-auto flex h-full w-full max-w-md flex-col bg-white shadow-lift">
            <div className="flex items-start justify-between gap-4 border-b border-black/10 p-5">
              <div>
                <h2 className="text-lg font-semibold text-ink">Hóa đơn bàn {paymentOrder.table?.number}</h2>
                <p className="mt-1 text-sm text-slate-600">{new Date(paymentOrder.createdAt).toLocaleString()}</p>
              </div>
              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-steel transition hover:bg-smoke hover:text-ink"
                onClick={() => setPaymentOrder(null)}
                aria-label="Đóng hóa đơn"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <div className="mb-4 flex items-center justify-between rounded-md bg-smoke p-3">
                <span className="text-sm font-medium text-slate-600">Trạng thái</span>
                <StatusBadge status={paymentOrder.status} />
              </div>
              <div className="space-y-3">
                {paymentOrder.items.map((item) => (
                  <div key={`${paymentOrder._id}-invoice-${item.menuItem}-${item.name}`} className="rounded-md border border-black/10 p-3 text-sm">
                    <div className="flex justify-between gap-3">
                      <div>
                        <p className="font-medium text-ink">{item.name}</p>
                        <p className="mt-1 text-slate-600">{item.quantity} x {formatCurrency(item.price)}</p>
                      </div>
                      <span className="font-semibold text-ink">{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                    {item.note ? <p className="mt-2 text-steel">{item.note}</p> : null}
                  </div>
                ))}
              </div>
              {paymentOrder.note ? <p className="mt-4 rounded-md bg-amber-50 p-3 text-sm text-amber-800">{paymentOrder.note}</p> : null}
            </div>
            <div className="border-t border-black/10 p-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">Tổng tiền</span>
                <span className="text-2xl font-semibold text-ink">{formatCurrency(paymentOrder.totalPrice)}</span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <Button type="button" className="bg-white !text-ink ring-1 ring-black/10 hover:bg-smoke hover:!text-ink" onClick={() => setPaymentOrder(null)}>
                  Hủy
                </Button>
                <Button type="button" onClick={() => pay(paymentOrder)}>
                  <CreditCard size={16} /> Đã thanh toán
                </Button>
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </AppShell>
  );
}

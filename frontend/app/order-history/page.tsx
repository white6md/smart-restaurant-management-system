"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, RefreshCw, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency } from "@/lib/format";
import { statusLabels } from "@/lib/constants";
import { api } from "@/services/api";
import { useAuth } from "@/store/auth";
import type { Order } from "@/types";

const pageSize = 6;
const previewItemLimit = 3;

export default function OrderHistoryPage() {
  const router = useRouter();
  const { token, user, hydrate } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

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

  function matchesDate(order: Order) {
    if (!dateFilter) return true;
    return order.createdAt.slice(0, 10) === dateFilter;
  }

  const filteredOrders = orders.filter((order) => matchesSearch(order) && matchesDate(order));
  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedOrders = filteredOrders.slice(startIndex, startIndex + pageSize);

  useEffect(() => hydrate(), [hydrate]);

  useEffect(() => {
    if (user && user.role !== "staff") router.replace("/dashboard");
  }, [router, user]);

  async function load() {
    if (!token || user?.role !== "staff") return;
    const data = await api<Order[]>("/orders?history=true", { token });
    setOrders(data);
  }

  useEffect(() => { load().catch(() => null); }, [token, user?.role]);

  useEffect(() => {
    setPage(1);
  }, [search, dateFilter]);

  return (
    <AppShell>
      <PageHeader
        title="Lịch sử đơn hàng"
      />
      <Panel className="mt-5">
        <div className="grid gap-4 lg:grid-cols-[minmax(320px,1fr)_auto] lg:items-end">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-ink">Tìm kiếm:</span>
            <Input placeholder="Tìm theo bàn, món, ghi chú" value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="block min-w-44 space-y-1.5">
              <span className="text-sm font-medium text-ink">Ngày:</span>
              <Input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
            </label>
            <Button type="button" className="w-fit bg-white !text-ink ring-1 ring-black/10 hover:bg-smoke hover:!text-ink sm:h-11" onClick={() => load()}>
              <RefreshCw size={16} /> Tải lại
            </Button>
          </div>
        </div>
      </Panel>
      <div className="mt-5 grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        {paginatedOrders.map((order) => (
          <Panel key={order._id} className="flex h-full min-h-[318px] flex-col">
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
            </div>
            <div className="mt-auto border-t border-black/10 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">Tổng tiền</span>
                <span className="text-xl font-semibold text-ink">{formatCurrency(order.totalPrice)}</span>
              </div>
              <Button type="button" className="mt-3 w-full" onClick={() => setSelectedOrder(order)}>
                <Eye size={16} /> Xem chi tiết
              </Button>
            </div>
          </Panel>
        ))}
      </div>
      {totalPages > 1 ? (
        <Panel className="mt-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-600">
              Hiển thị {startIndex + 1}-{Math.min(startIndex + pageSize, filteredOrders.length)} trong {filteredOrders.length} đơn hàng
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                className="bg-white !text-ink ring-1 ring-black/10 hover:bg-smoke hover:!text-ink"
                disabled={currentPage === 1}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
              >
                Trước
              </Button>
              <span className="min-w-20 text-center text-sm font-medium text-ink">Trang {currentPage}/{totalPages}</span>
              <Button
                type="button"
                className="bg-white !text-ink ring-1 ring-black/10 hover:bg-smoke hover:!text-ink"
                disabled={currentPage === totalPages}
                onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
              >
                Sau
              </Button>
            </div>
          </div>
        </Panel>
      ) : null}
      {filteredOrders.length === 0 ? (
        <Panel className="mt-5">
          <p className="text-sm text-slate-600">Chưa có lịch sử order nào trong 2 tuần gần nhất.</p>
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
    </AppShell>
  );
}

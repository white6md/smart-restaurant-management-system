"use client";

import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Download, Filter, Plus, QrCode, RotateCcw, Trash2, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/Button";
import { Input, Select } from "@/components/Input";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { StatusBadge } from "@/components/StatusBadge";
import { statusLabels } from "@/lib/constants";
import { api } from "@/services/api";
import { useAuth } from "@/store/auth";
import type { Table, TableStatus } from "@/types";

export default function TablesPage() {
  const { token, hydrate } = useAuth();
  const [tables, setTables] = useState<Table[]>([]);
  const [form, setForm] = useState({ capacity: "2" });
  const [filters, setFilters] = useState({ number: "", status: "all", minCapacity: "" });
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedQrTable, setSelectedQrTable] = useState<Table | null>(null);
  const tableStatuses: TableStatus[] = ["available", "occupied", "reserved", "cleaning"];
  const filteredTables = tables.filter((table) => {
    const matchesNumber = table.number.toLowerCase().includes(filters.number.trim().toLowerCase());
    const matchesStatus = filters.status === "all" || table.status === filters.status;
    const minCapacity = Number(filters.minCapacity);
    const matchesCapacity = !filters.minCapacity || table.capacity >= minCapacity;
    return matchesNumber && matchesStatus && matchesCapacity;
  });

  useEffect(() => hydrate(), [hydrate]);
  async function load() {
    if (token) setTables(await api<Table[]>("/tables", { token }));
  }
  useEffect(() => { load().catch(() => null); }, [token]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    await api<Table>("/tables", { method: "POST", token, body: JSON.stringify({ capacity: Number(form.capacity) }) });
    toast.success("Đã thêm bàn");
    setForm({ capacity: "2" });
    setShowCreateForm(false);
    load();
  }

  async function updateStatus(table: Table, status: TableStatus) {
    if (!token) return;
    await api<Table>(`/tables/${table._id}`, { method: "PUT", token, body: JSON.stringify({ status }) });
    load();
  }

  async function deleteTable(table: Table) {
    if (!token) return;
    if (!window.confirm(`Bạn có chắc muốn xóa bàn ${table.number}?`)) return;
    await api<void>(`/tables/${table._id}`, { method: "DELETE", token });
    toast.success("Đã xóa bàn");
    setSelectedQrTable((selectedTable) => selectedTable?._id === table._id ? null : selectedTable);
    load();
  }

  return (
    <AppShell>
      <PageHeader title="Quản lý bàn" subtitle="Quản lý sức chứa, trạng thái sử dụng và mã QR riêng cho từng bàn." />
      <div className="space-y-5">
        <div className="flex justify-end">
          <Button type="button" onClick={() => setShowCreateForm(true)} disabled={showCreateForm}>
            <Plus size={16} /> Thêm bàn mới
          </Button>
        </div>
        <Panel>
          <div className="grid gap-3 lg:grid-cols-[1fr_220px_180px_auto] lg:items-end">
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-ink">Số bàn:</span>
              <Input placeholder="Tìm theo số bàn" value={filters.number} onChange={(e) => setFilters({ ...filters, number: e.target.value })} />
            </label>
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-ink">Trạng thái:</span>
              <Select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
                <option value="all">Tất cả trạng thái</option>
                {tableStatuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}
              </Select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-ink">Số chỗ tối thiểu:</span>
              <Input placeholder="VD: 4" type="number" min={1} value={filters.minCapacity} onChange={(e) => setFilters({ ...filters, minCapacity: e.target.value })} />
            </label>
            <Button type="button" className="bg-white !text-ink ring-1 ring-black/10 hover:bg-smoke hover:!text-ink" onClick={() => setFilters({ number: "", status: "all", minCapacity: "" })}>
              <RotateCcw size={16} /> Xóa lọc
            </Button>
          </div>
          <div className="mt-3 flex items-center gap-2 text-sm text-slate-600">
            <Filter size={16} />
            <span>Đang hiển thị {filteredTables.length}/{tables.length} bàn</span>
          </div>
        </Panel>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredTables.map((table) => (
            <Panel key={table._id}>
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-semibold">Bàn {table.number}</h2>
                  <p className="text-sm text-slate-600">{table.capacity} chỗ</p>
                </div>
                <StatusBadge status={table.status} />
              </div>
              <div className="my-5 flex gap-2">
                <Button type="button" className="flex-1 bg-white !text-ink ring-1 ring-black/10 hover:bg-smoke hover:!text-ink" onClick={() => setSelectedQrTable(table)}>
                  <QrCode size={16} /> Xem QR
                </Button>
                <Button type="button" className="flex-1 bg-red-600 hover:bg-red-700" onClick={() => deleteTable(table)}>
                  <Trash2 size={16} /> Xóa bàn
                </Button>
              </div>
              <Select value={table.status} onChange={(e) => updateStatus(table, e.target.value as TableStatus)}>
                {tableStatuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}
              </Select>
            </Panel>
          ))}
        </div>
        {filteredTables.length === 0 ? (
          <Panel>
            <p className="text-sm text-slate-600">Không có bàn nào phù hợp với bộ lọc hiện tại.</p>
          </Panel>
        ) : null}
      </div>
      {showCreateForm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 px-4 py-6">
          <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="text-base font-semibold text-ink">Thêm bàn mới</h2>
              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-steel transition hover:bg-smoke hover:text-ink"
                onClick={() => {
                  setForm({ capacity: "2" });
                  setShowCreateForm(false);
                }}
                aria-label="Đóng form thêm bàn"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={submit} className="space-y-3">
              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-ink">Số chỗ:</span>
                <Input placeholder="Số chỗ ngồi" type="number" min={1} value={form.capacity} onChange={(e) => setForm({ capacity: e.target.value })} required />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  className="bg-white !text-ink ring-1 ring-black/10 hover:bg-smoke hover:!text-ink"
                  onClick={() => {
                    setForm({ capacity: "2" });
                    setShowCreateForm(false);
                  }}
                >
                  Hủy
                </Button>
                <Button><Plus size={16} /> Thêm bàn</Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
      {selectedQrTable ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 px-4 py-6">
          <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-ink">Mã QR bàn {selectedQrTable.number}</h2>
                <p className="text-sm text-slate-600">{selectedQrTable.capacity} chỗ</p>
              </div>
              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-steel transition hover:bg-smoke hover:text-ink"
                onClick={() => setSelectedQrTable(null)}
                aria-label="Đóng mã QR"
              >
                <X size={18} />
              </button>
            </div>
            {selectedQrTable.qrCode ? (
              <>
                <div className="rounded-lg bg-smoke p-5">
                  <img
                    src={selectedQrTable.qrCode}
                    alt={`Mã QR bàn ${selectedQrTable.number}`}
                    className="mx-auto h-64 w-64 rounded-md bg-white p-3 shadow-sm"
                  />
                </div>
                <div className="mt-4 flex justify-end gap-2">
                  <Button type="button" className="bg-white !text-ink ring-1 ring-black/10 hover:bg-smoke hover:!text-ink" onClick={() => setSelectedQrTable(null)}>
                    Hủy
                  </Button>
                  <a
                    href={selectedQrTable.qrCode}
                    download={`ban-${selectedQrTable.number}-qr.png`}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-mint hover:shadow-soft"
                  >
                    <Download size={16} /> Tải PNG
                  </a>
                </div>
              </>
            ) : (
              <p className="rounded-md bg-smoke p-4 text-sm text-slate-600">Bàn này chưa có mã QR.</p>
            )}
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}

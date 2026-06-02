"use client";

import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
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
  const [form, setForm] = useState({ number: "", capacity: "2" });

  useEffect(() => hydrate(), [hydrate]);
  async function load() {
    if (token) setTables(await api<Table[]>("/tables", { token }));
  }
  useEffect(() => { load().catch(() => null); }, [token]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    await api<Table>("/tables", { method: "POST", token, body: JSON.stringify({ number: form.number, capacity: Number(form.capacity) }) });
    toast.success("Đã thêm bàn");
    setForm({ number: "", capacity: "2" });
    load();
  }

  async function updateStatus(table: Table, status: TableStatus) {
    if (!token) return;
    await api<Table>(`/tables/${table._id}`, { method: "PUT", token, body: JSON.stringify({ status }) });
    load();
  }

  return (
    <AppShell>
      <PageHeader title="Quản lý bàn" subtitle="Quản lý sức chứa, trạng thái sử dụng và mã QR riêng cho từng bàn." />
      <div className="grid gap-5 xl:grid-cols-[320px_1fr]">
        <Panel title="Thêm bàn mới">
          <form onSubmit={submit} className="space-y-3">
            <Input placeholder="Số bàn" value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} required />
            <Input placeholder="Sức chứa" type="number" min={1} value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} required />
            <Button><Plus size={16} /> Thêm bàn</Button>
          </form>
        </Panel>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {tables.map((table) => (
            <Panel key={table._id}>
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-semibold">Bàn {table.number}</h2>
                  <p className="text-sm text-slate-600">{table.capacity} chỗ</p>
                </div>
                <StatusBadge status={table.status} />
              </div>
              {table.qrCode ? <div className="my-5 rounded-lg bg-smoke p-4"><img src={table.qrCode} alt="" className="mx-auto h-36 w-36 rounded-md bg-white p-2 shadow-sm" /></div> : null}
              <Select value={table.status} onChange={(e) => updateStatus(table, e.target.value as TableStatus)}>
                {["available", "occupied", "reserved", "cleaning"].map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}
              </Select>
            </Panel>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

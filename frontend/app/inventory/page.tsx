"use client";

import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { api } from "@/services/api";
import { useAuth } from "@/store/auth";

type Inventory = { _id: string; name: string; unit: string; quantity: number; lowStockThreshold: number; supplier?: string; isLowStock?: boolean };

export default function InventoryPage() {
  const { token, hydrate } = useAuth();
  const [items, setItems] = useState<Inventory[]>([]);
  const [form, setForm] = useState({ name: "", unit: "kg", quantity: "0", lowStockThreshold: "10", supplier: "" });

  useEffect(() => hydrate(), [hydrate]);
  async function load() {
    if (token) setItems(await api<Inventory[]>("/inventory", { token }));
  }
  useEffect(() => { load().catch(() => null); }, [token]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    await api<Inventory>("/inventory", { method: "POST", token, body: JSON.stringify({ ...form, quantity: Number(form.quantity), lowStockThreshold: Number(form.lowStockThreshold) }) });
    toast.success("Đã thêm nguyên liệu");
    setForm({ name: "", unit: "kg", quantity: "0", lowStockThreshold: "10", supplier: "" });
    load();
  }

  async function updateQuantity(item: Inventory, quantity: number) {
    if (!token) return;
    await api<Inventory>(`/inventory/${item._id}`, { method: "PUT", token, body: JSON.stringify({ quantity }) });
    load();
  }

  return (
    <AppShell>
      <PageHeader title="Kho nguyên liệu" subtitle="Theo dõi số lượng nguyên liệu và cảnh báo các mặt hàng sắp hết." />
      <div className="grid gap-5 xl:grid-cols-[340px_1fr]">
        <Panel title="Thêm nguyên liệu">
          <form onSubmit={submit} className="space-y-3">
            <Input placeholder="Tên nguyên liệu" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Input placeholder="Đơn vị" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} required />
            <Input type="number" placeholder="Số lượng" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            <Input type="number" placeholder="Ngưỡng cảnh báo" value={form.lowStockThreshold} onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })} />
            <Input placeholder="Nhà cung cấp" value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} />
            <Button>Thêm nguyên liệu</Button>
          </form>
        </Panel>
        <Panel title="Tồn kho">
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((item) => (
              <div key={item._id} className="rounded-lg border border-black/10 bg-smoke/50 p-4">
                <div className="flex justify-between">
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-sm text-steel">{item.supplier || "Chưa có nhà cung cấp"}</p>
                  </div>
                  <span className={item.quantity <= item.lowStockThreshold ? "rounded-full bg-coral/10 px-2.5 py-1 text-sm font-semibold text-coral" : "rounded-full bg-sage px-2.5 py-1 text-sm font-semibold text-mint"}>{item.quantity} {item.unit}</span>
                </div>
                <Input className="mt-3" type="number" value={item.quantity} onChange={(e) => updateQuantity(item, Number(e.target.value))} />
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </AppShell>
  );
}

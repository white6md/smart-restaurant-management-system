"use client";

import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus, X } from "lucide-react";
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
  const [showCreateForm, setShowCreateForm] = useState(false);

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
    setShowCreateForm(false);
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
      <div className="space-y-5">
        <div className="flex justify-end">
          <Button type="button" onClick={() => setShowCreateForm(true)} disabled={showCreateForm}>
            <Plus size={16} /> Thêm nguyên liệu
          </Button>
        </div>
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
      {showCreateForm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 px-4 py-6">
          <div className="w-full max-w-lg rounded-lg bg-white p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="text-base font-semibold text-ink">Thêm nguyên liệu</h2>
              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-steel transition hover:bg-smoke hover:text-ink"
                onClick={() => {
                  setForm({ name: "", unit: "kg", quantity: "0", lowStockThreshold: "10", supplier: "" });
                  setShowCreateForm(false);
                }}
                aria-label="Đóng form thêm nguyên liệu"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={submit} className="space-y-3">
              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-ink">Tên nguyên liệu:</span>
                <Input placeholder="Tên nguyên liệu" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium text-ink">Đơn vị:</span>
                  <Input placeholder="Đơn vị" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} required />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium text-ink">Số lượng:</span>
                  <Input type="number" min={0} placeholder="Số lượng" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium text-ink">Ngưỡng cảnh báo:</span>
                  <Input type="number" min={0} placeholder="Ngưỡng cảnh báo" value={form.lowStockThreshold} onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })} />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium text-ink">Nhà cung cấp:</span>
                  <Input placeholder="Nhà cung cấp" value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} />
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  className="bg-white !text-ink ring-1 ring-black/10 hover:bg-smoke hover:!text-ink"
                  onClick={() => {
                    setForm({ name: "", unit: "kg", quantity: "0", lowStockThreshold: "10", supplier: "" });
                    setShowCreateForm(false);
                  }}
                >
                  Hủy
                </Button>
                <Button><Plus size={16} /> Thêm nguyên liệu</Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}

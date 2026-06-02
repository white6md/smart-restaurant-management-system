"use client";

import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Search } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/Button";
import { Input, Select, Textarea } from "@/components/Input";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { api } from "@/services/api";
import { useAuth } from "@/store/auth";
import type { Category, MenuItem } from "@/types";

export default function MenuPage() {
  const { token, hydrate } = useAuth();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ name: "", description: "", price: "", category: "", image: "" });

  useEffect(() => hydrate(), [hydrate]);
  async function load() {
    const [menu, cats] = await Promise.all([
      api<{ data: MenuItem[] }>(`/menu?search=${encodeURIComponent(search)}`),
      api<Category[]>("/categories")
    ]);
    setItems(menu.data);
    setCategories(cats);
    if (!form.category && cats[0]) setForm((value) => ({ ...value, category: cats[0]._id }));
  }
  useEffect(() => { load().catch(() => null); }, [search]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    await api<MenuItem>("/menu", { method: "POST", token, body: JSON.stringify({ ...form, price: Number(form.price) }) });
    toast.success("Đã thêm món vào thực đơn");
    setForm({ name: "", description: "", price: "", category: categories[0]?._id || "", image: "" });
    load();
  }

  async function toggle(item: MenuItem) {
    if (!token) return;
    await api<MenuItem>(`/menu/${item._id}`, { method: "PUT", token, body: JSON.stringify({ isAvailable: !item.isAvailable }) });
    load();
  }

  return (
    <AppShell>
      <PageHeader title="Quản lý thực đơn" subtitle="Thêm món, quản lý trạng thái còn bán, tìm kiếm và sắp xếp theo danh mục." />
      <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
        <Panel title="Thêm món mới">
          <form onSubmit={submit} className="space-y-3">
            <Input placeholder="Tên món" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Textarea placeholder="Mô tả" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <Input placeholder="Giá" type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
            <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
            </Select>
            <Input placeholder="URL hình ảnh" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
            <Button><Plus size={16} /> Thêm món</Button>
          </form>
        </Panel>
        <Panel>
          <div className="mb-5 flex items-center gap-2 rounded-md border border-black/10 bg-smoke/60 px-3">
            <Search size={18} className="text-steel" />
            <Input placeholder="Tìm món..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <article key={item._id} className="surface group overflow-hidden">
                <img className="h-44 w-full object-cover transition duration-300 group-hover:scale-105" src={item.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80"} alt="" />
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-semibold">{item.name}</h2>
                    <span className="rounded-full bg-sage px-2.5 py-1 text-sm font-semibold text-mint">${item.price.toFixed(2)}</span>
                  </div>
                  <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-steel">{item.description}</p>
                  <button onClick={() => toggle(item)} className="mt-4 rounded-md border border-black/10 bg-white px-3 py-2 text-sm font-semibold transition hover:border-mint hover:text-mint">
                    {item.isAvailable ? "Ngừng bán" : "Mở bán"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </Panel>
      </div>
    </AppShell>
  );
}

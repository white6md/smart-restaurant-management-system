"use client";

import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ImageUp, Plus, Search, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/Button";
import { Input, Select, Textarea } from "@/components/Input";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { formatCurrency } from "@/lib/format";
import { api } from "@/services/api";
import { useAuth } from "@/store/auth";
import type { Category, MenuItem } from "@/types";

export default function MenuPage() {
  const { token, hydrate } = useAuth();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [availability, setAvailability] = useState("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, limit: 6, total: 0, pages: 1 });
  const [formOpen, setFormOpen] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [form, setForm] = useState({ name: "", description: "", price: "", category: "" });

  useEffect(() => hydrate(), [hydrate]);
  async function load() {
    const params = new URLSearchParams({
      search,
      page: String(page),
      limit: String(meta.limit)
    });
    if (category) params.set("category", category);
    if (availability) params.set("available", availability);

    const [menu, cats] = await Promise.all([
      api<{ data: MenuItem[]; meta: { page: number; limit: number; total: number; pages: number } }>(`/menu?${params.toString()}`),
      api<Category[]>("/categories")
    ]);
    setItems(menu.data);
    setMeta(menu.meta);
    setCategories(cats);
    if (!form.category && cats[0]) setForm((value) => ({ ...value, category: cats[0]._id }));
  }
  useEffect(() => { load().catch(() => null); }, [search, category, availability, page]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    const payload = new FormData();
    payload.append("name", form.name);
    payload.append("description", form.description);
    payload.append("price", form.price);
    payload.append("category", form.category);
    if (imageFile) payload.append("imageFile", imageFile);

    await api<MenuItem>("/menu", { method: "POST", token, body: payload });
    toast.success("Đã thêm món vào thực đơn");
    closeForm();
    load();
  }

  function openForm() {
    setForm({ name: "", description: "", price: "", category: categories[0]?._id || "" });
    setImageFile(null);
    setFormOpen(true);
  }

  function closeForm() {
    setForm({ name: "", description: "", price: "", category: categories[0]?._id || "" });
    setImageFile(null);
    setFormOpen(false);
  }

  async function toggle(item: MenuItem) {
    if (!token) return;
    await api<MenuItem>(`/menu/${item._id}`, { method: "PUT", token, body: JSON.stringify({ isAvailable: !item.isAvailable }) });
    load();
  }

  return (
    <AppShell>
      <PageHeader
        title="Quản lý thực đơn"
        subtitle="Thêm món, quản lý trạng thái còn bán, tìm kiếm và sắp xếp theo danh mục."
        action={<Button onClick={openForm}><Plus size={16} /> Thêm món mới</Button>}
      />
      <div>
        <Panel>
          <div className="mb-5 grid gap-3 lg:grid-cols-[1fr_220px_180px]">
            <div className="flex items-center gap-2 rounded-md border border-black/10 bg-smoke/60 px-3">
              <Search size={18} className="text-steel" />
              <Input
                placeholder="Tìm món..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <Select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Tất cả danh mục</option>
              {categories.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
            </Select>
            <Select
              value={availability}
              onChange={(e) => {
                setAvailability(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Tất cả trạng thái</option>
              <option value="true">Đang bán</option>
              <option value="false">Ngừng bán</option>
            </Select>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <article key={item._id} className="surface group overflow-hidden">
                <img className="h-44 w-full object-cover transition duration-300 group-hover:scale-105" src={item.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80"} alt="" />
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-semibold">{item.name}</h2>
                    <span className="rounded-full bg-sage px-2.5 py-1 text-sm font-semibold text-mint">{formatCurrency(item.price)}</span>
                  </div>
                  <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-steel">{item.description}</p>
                  <button onClick={() => toggle(item)} className="mt-4 rounded-md border border-black/10 bg-white px-3 py-2 text-sm font-semibold transition hover:border-mint hover:text-mint">
                    {item.isAvailable ? "Ngừng bán" : "Mở bán"}
                  </button>
                </div>
              </article>
            ))}
          </div>
          {(meta.pages || 1) > 1 ? (
            <div className="mt-6 flex flex-col gap-3 border-t border-black/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-steel">
                Hiển thị {items.length} / {meta.total} món
              </p>
              <div className="flex items-center gap-2">
                <button
                  className="rounded-md border border-black/10 bg-white px-3 py-2 text-sm font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={page <= 1}
                  onClick={() => setPage((value) => Math.max(value - 1, 1))}
                >
                  Trang trước
                </button>
                <span className="rounded-md bg-smoke px-3 py-2 text-sm font-semibold text-steel">
                  {meta.page} / {meta.pages || 1}
                </span>
                <button
                  className="rounded-md border border-black/10 bg-white px-3 py-2 text-sm font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={page >= (meta.pages || 1)}
                  onClick={() => setPage((value) => Math.min(value + 1, meta.pages || 1))}
                >
                  Trang sau
                </button>
              </div>
            </div>
          ) : null}
        </Panel>
      </div>
      {formOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 px-4 py-6 backdrop-blur-sm">
          <div className="surface w-full max-w-lg p-6 shadow-lift">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-ink">Thêm món mới</h2>
                <p className="mt-1 text-sm text-steel">Nhập thông tin món ăn và tải ảnh từ máy của bạn.</p>
              </div>
              <button type="button" onClick={closeForm} className="grid h-9 w-9 place-items-center rounded-md border border-black/10 bg-white text-steel transition hover:border-coral hover:text-coral">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={submit} className="space-y-3">
              <Input placeholder="Tên món" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <Textarea placeholder="Mô tả" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <Input placeholder="Giá VND" type="number" step="1000" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
              <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required>
                {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
              </Select>
              <label className="block rounded-lg border border-dashed border-black/20 bg-smoke/60 p-4 text-sm transition hover:border-mint">
                <span className="flex items-center gap-2 font-semibold text-ink">
                  <ImageUp size={18} className="text-mint" />
                  Upload ảnh món ăn
                </span>
                <span className="mt-1 block text-xs text-steel">{imageFile ? imageFile.name : "Chọn ảnh từ máy tính"}</span>
                <input
                  className="sr-only"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                />
              </label>
              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button type="button" onClick={closeForm} className="inline-flex h-10 items-center rounded-md border border-black/10 bg-white px-4 text-sm font-semibold text-ink transition hover:border-coral hover:text-coral">
                  Hủy
                </button>
                <Button><Plus size={16} /> Thêm món</Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}

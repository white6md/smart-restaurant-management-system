"use client";

import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/Button";
import { Input, Select } from "@/components/Input";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { roleLabels } from "@/lib/constants";
import { api } from "@/services/api";
import { useAuth } from "@/store/auth";
import type { Role, User } from "@/types";

export default function UsersPage() {
  const { token, hydrate } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "staff" as Role });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  useEffect(() => hydrate(), [hydrate]);
  async function load() {
    if (token) setUsers(await api<User[]>("/users", { token }));
  }
  useEffect(() => { load().catch(() => null); }, [token]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    if (editingId) {
      await api<User>(`/users/${editingId}`, {
        method: "PUT",
        token,
        body: JSON.stringify({ name: form.name, email: form.email, role: form.role })
      });
      toast.success("Đã cập nhật tài khoản");
    } else {
      await api<User>("/users", { method: "POST", token, body: JSON.stringify(form) });
      toast.success("Đã tạo tài khoản");
    }
    resetForm();
    load();
  }

  function resetForm() {
    setEditingId(null);
    setForm({ name: "", email: "", password: "", role: "staff" });
    setFormOpen(false);
  }

  function edit(user: User) {
    setEditingId(user._id);
    setForm({ name: user.name, email: user.email, password: "", role: user.role });
    setFormOpen(true);
  }

  function openCreateForm() {
    setEditingId(null);
    setForm({ name: "", email: "", password: "", role: "staff" });
    setFormOpen(true);
  }

  async function toggle(user: User) {
    if (!token) return;
    if (user.role === "admin") {
      toast.error("Không thể khóa tài khoản quản trị");
      return;
    }
    try {
      await api(`/users/${user._id}/toggle`, { method: "PATCH", token });
      toast.success(user.isActive ? "Đã khóa tài khoản" : "Đã mở khóa tài khoản");
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể cập nhật tài khoản");
    }
  }

  async function remove(user: User) {
    if (!token) return;
    if (user.role === "admin") {
      toast.error("Không thể xóa tài khoản quản trị");
      return;
    }
    if (!window.confirm(`Bạn có chắc muốn xóa tài khoản ${user.email}?`)) return;
    try {
      await api(`/users/${user._id}`, { method: "DELETE", token });
      toast.success("Đã xóa tài khoản");
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể xóa tài khoản");
    }
  }

  return (
    <AppShell>
      <PageHeader
        title="Tài khoản người dùng"
        subtitle="Tạo tài khoản, phân quyền và khóa hoặc mở quyền truy cập hệ thống."
        action={<Button onClick={openCreateForm}><Plus size={16} /> Tạo tài khoản</Button>}
      />
      <div>
        <Panel title="Danh sách tài khoản">
          <div className="overflow-x-auto">
            <table className="table-clean min-w-[680px]">
              <thead><tr><th>Họ tên</th><th>Email</th><th>Vai trò</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td className="font-medium">{user.name}</td>
                    <td>{user.email}</td>
                    <td>{roleLabels[user.role]}</td>
                    <td><span className={user.isActive ? "text-mint font-semibold" : "text-coral font-semibold"}>{user.isActive ? "Đang hoạt động" : "Đã khóa"}</span></td>
                    <td>
                      <div className="flex flex-wrap gap-2">
                        <button className="inline-flex items-center gap-1 rounded-md border border-black/10 bg-white px-3 py-1.5 font-semibold transition hover:border-mint hover:text-mint" onClick={() => edit(user)}>
                          <Pencil size={14} /> Sửa
                        </button>
                        {user.role !== "admin" ? (
                          <>
                            <button className="rounded-md border border-black/10 bg-white px-3 py-1.5 font-semibold transition hover:border-mint hover:text-mint" onClick={() => toggle(user)}>{user.isActive ? "Khóa" : "Mở khóa"}</button>
                            <button className="inline-flex items-center gap-1 rounded-md border border-black/10 bg-white px-3 py-1.5 font-semibold transition hover:border-coral hover:text-coral" onClick={() => remove(user)}>
                              <Trash2 size={14} /> Xóa
                            </button>
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
      {formOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 px-4 py-6 backdrop-blur-sm">
          <div className="surface w-full max-w-md p-6 shadow-lift">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-ink">{editingId ? "Sửa tài khoản" : "Tạo tài khoản"}</h2>
                <p className="mt-1 text-sm text-steel">{editingId ? "Cập nhật thông tin và vai trò người dùng." : "Nhập thông tin để tạo tài khoản mới."}</p>
              </div>
              <button type="button" onClick={resetForm} className="grid h-9 w-9 place-items-center rounded-md border border-black/10 bg-white text-steel transition hover:border-coral hover:text-coral">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={submit} className="space-y-3">
              <Input placeholder="Họ tên" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <Input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              {!editingId ? (
                <Input placeholder="Mật khẩu" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              ) : null}
              <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
                <option value="admin">Quản trị</option>
                <option value="manager">Quản lý</option>
                <option value="staff">Nhân viên</option>
              </Select>
              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button type="button" onClick={resetForm} className="inline-flex h-10 items-center gap-2 rounded-md border border-black/10 bg-white px-4 text-sm font-semibold text-ink transition hover:border-coral hover:text-coral">
                  Hủy
                </button>
                <Button>{editingId ? <Pencil size={16} /> : <Plus size={16} />} {editingId ? "Lưu thay đổi" : "Tạo tài khoản"}</Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}

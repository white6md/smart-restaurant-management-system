"use client";

import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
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
  const [form, setForm] = useState({ name: "", email: "", password: "password123", role: "staff" as Role });

  useEffect(() => hydrate(), [hydrate]);
  async function load() {
    if (token) setUsers(await api<User[]>("/users", { token }));
  }
  useEffect(() => { load().catch(() => null); }, [token]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    await api<User>("/users", { method: "POST", token, body: JSON.stringify(form) });
    toast.success("Đã tạo tài khoản");
    setForm({ name: "", email: "", password: "password123", role: "staff" });
    load();
  }

  async function toggle(user: User) {
    if (!token) return;
    await api(`/users/${user._id}/toggle`, { method: "PATCH", token });
    load();
  }

  return (
    <AppShell>
      <PageHeader title="Tài khoản người dùng" subtitle="Tạo tài khoản, phân quyền và khóa hoặc mở quyền truy cập hệ thống." />
      <div className="grid gap-5 xl:grid-cols-[340px_1fr]">
        <Panel title="Tạo tài khoản">
          <form onSubmit={submit} className="space-y-3">
            <Input placeholder="Họ tên" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            <Input placeholder="Mật khẩu tạm" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
              <option value="admin">Quản trị</option>
              <option value="manager">Quản lý</option>
              <option value="staff">Nhân viên</option>
            </Select>
            <Button><Plus size={16} /> Tạo tài khoản</Button>
          </form>
        </Panel>
        <Panel title="Danh sách tài khoản">
          <div className="overflow-x-auto">
            <table className="table-clean min-w-[680px]">
              <thead><tr><th>Họ tên</th><th>Email</th><th>Vai trò</th><th>Trạng thái</th><th></th></tr></thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td className="font-medium">{user.name}</td>
                    <td>{user.email}</td>
                    <td>{roleLabels[user.role]}</td>
                    <td><span className={user.isActive ? "text-mint font-semibold" : "text-coral font-semibold"}>{user.isActive ? "Đang hoạt động" : "Đã khóa"}</span></td>
                    <td><button className="rounded-md border border-black/10 bg-white px-3 py-1.5 font-semibold transition hover:border-mint hover:text-mint" onClick={() => toggle(user)}>{user.isActive ? "Khóa" : "Mở khóa"}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </AppShell>
  );
}

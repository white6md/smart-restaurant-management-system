"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/Button";
import { Input, Select } from "@/components/Input";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { api } from "@/services/api";
import { useAuth } from "@/store/auth";
import type { User } from "@/types";

type EmployeeForm = {
  name: string;
  email: string;
  password: string;
};

const emptyForm: EmployeeForm = { name: "", email: "", password: "" };
type StatusFilter = "all" | "active" | "locked";

export default function EmployeesPage() {
  const router = useRouter();
  const { token, user, hydrate } = useAuth();
  const [employees, setEmployees] = useState<User[]>([]);
  const [form, setForm] = useState<EmployeeForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  useEffect(() => hydrate(), [hydrate]);

  useEffect(() => {
    if (user && user.role !== "manager") router.replace("/dashboard");
  }, [router, user]);

  async function load() {
    if (!token || user?.role !== "manager") return;
    setEmployees(await api<User[]>("/users", { token }));
  }

  useEffect(() => {
    load().catch(() => null);
  }, [token, user?.role]);

  const filteredEmployees = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return employees.filter((employee) => {
      const matchesSearch = !keyword || [employee.name, employee.email].some((value) => value.toLowerCase().includes(keyword));
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && employee.isActive) ||
        (statusFilter === "locked" && !employee.isActive);
      return matchesSearch && matchesStatus;
    });
  }, [employees, search, statusFilter]);

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
    setFormOpen(false);
  }

  function openCreateForm() {
    setEditingId(null);
    setForm(emptyForm);
    setFormOpen(true);
  }

  function edit(employee: User) {
    setEditingId(employee._id);
    setForm({ name: employee.name, email: employee.email, password: "" });
    setFormOpen(true);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;

    try {
      if (editingId) {
        await api<User>(`/users/${editingId}`, {
          method: "PUT",
          token,
          body: JSON.stringify({ name: form.name, email: form.email })
        });
        toast.success("Đã cập nhật nhân viên");
      } else {
        await api<User>("/users", {
          method: "POST",
          token,
          body: JSON.stringify({ ...form, role: "staff" })
        });
        toast.success("Đã thêm nhân viên");
      }
      resetForm();
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể lưu nhân viên");
    }
  }

  async function toggle(employee: User) {
    if (!token) return;
    try {
      await api(`/users/${employee._id}/toggle`, { method: "PATCH", token });
      toast.success(employee.isActive ? "Đã khóa nhân viên" : "Đã mở khóa nhân viên");
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể cập nhật nhân viên");
    }
  }

  async function remove(employee: User) {
    if (!token) return;
    if (!window.confirm(`Bạn có chắc muốn xóa nhân viên ${employee.email}?`)) return;
    try {
      await api(`/users/${employee._id}`, { method: "DELETE", token });
      toast.success("Đã xóa nhân viên");
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể xóa nhân viên");
    }
  }

  return (
    <AppShell>
      <PageHeader
        title="Quản lý nhân viên"
        subtitle="Tạo tài khoản nhân viên, cập nhật thông tin và khóa hoặc mở quyền truy cập."
        action={<Button onClick={openCreateForm}><Plus size={16} /> Thêm nhân viên</Button>}
      />

      <Panel>
        <div className="mb-5 grid gap-3 rounded-md border border-black/10 bg-white p-4 shadow-sm md:grid-cols-[minmax(0,1fr)_220px] md:items-end">
          <label>
            <span className="mb-2 block text-sm font-medium text-ink">Tìm kiếm:</span>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-steel" size={16} />
              <Input
                className="h-11 pl-9"
                placeholder="Tìm theo tên hoặc email"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </label>
          <label>
            <span className="mb-2 block text-sm font-medium text-ink">Trạng thái:</span>
            <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}>
              <option value="all">Tất cả trạng thái</option>
              <option value="active">Đang hoạt động</option>
              <option value="locked">Đã khóa</option>
            </Select>
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="table-clean min-w-[640px]">
            <thead>
              <tr>
                <th>Họ tên</th>
                <th>Email</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map((employee) => (
                <tr key={employee._id}>
                  <td className="font-medium">{employee.name}</td>
                  <td>{employee.email}</td>
                  <td>
                    <span className={employee.isActive ? "font-semibold text-mint" : "font-semibold text-coral"}>
                      {employee.isActive ? "Đang hoạt động" : "Đã khóa"}
                    </span>
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-2">
                      <button className="inline-flex items-center gap-1 rounded-md border border-black/10 bg-white px-3 py-1.5 font-semibold transition hover:border-mint hover:text-mint" onClick={() => edit(employee)}>
                        <Pencil size={14} /> Sửa
                      </button>
                      <button className="rounded-md border border-black/10 bg-white px-3 py-1.5 font-semibold transition hover:border-mint hover:text-mint" onClick={() => toggle(employee)}>
                        {employee.isActive ? "Khóa" : "Mở khóa"}
                      </button>
                      <button className="inline-flex items-center gap-1 rounded-md border border-black/10 bg-white px-3 py-1.5 font-semibold transition hover:border-coral hover:text-coral" onClick={() => remove(employee)}>
                        <Trash2 size={14} /> Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!filteredEmployees.length ? (
                <tr>
                  <td className="py-8 text-center text-steel" colSpan={4}>Chưa có nhân viên phù hợp.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Panel>

      {formOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 px-4 py-6 backdrop-blur-sm">
          <div className="surface w-full max-w-md p-6 shadow-lift">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-ink">{editingId ? "Sửa nhân viên" : "Thêm nhân viên"}</h2>
                <p className="mt-1 text-sm text-steel">{editingId ? "Cập nhật thông tin tài khoản nhân viên." : "Tạo tài khoản đăng nhập cho nhân viên."}</p>
              </div>
              <button type="button" onClick={resetForm} className="grid h-9 w-9 place-items-center rounded-md border border-black/10 bg-white text-steel transition hover:border-coral hover:text-coral">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={submit} className="space-y-3">
              <Input placeholder="Họ tên" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
              <Input placeholder="Email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
              {!editingId ? (
                <Input placeholder="Mật khẩu" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required minLength={6} />
              ) : null}
              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button type="button" onClick={resetForm} className="inline-flex h-10 items-center gap-2 rounded-md border border-black/10 bg-white px-4 text-sm font-semibold text-ink transition hover:border-coral hover:text-coral">
                  Hủy
                </button>
                <Button>{editingId ? <Pencil size={16} /> : <Plus size={16} />} {editingId ? "Lưu thay đổi" : "Thêm nhân viên"}</Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}

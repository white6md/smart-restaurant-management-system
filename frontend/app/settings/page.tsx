"use client";

import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { KeyRound, Save } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { api } from "@/services/api";
import { useAuth } from "@/store/auth";
import type { User } from "@/types";

export default function SettingsPage() {
  const { token, user, hydrate, setUser } = useAuth();
  const [profile, setProfile] = useState({ name: "", email: "" });
  const [password, setPassword] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => hydrate(), [hydrate]);

  useEffect(() => {
    if (user) {
      setProfile({ name: user.name || "", email: user.email || "" });
    }
  }, [user]);

  async function submitProfile(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setSavingProfile(true);
    try {
      const updated = await api<User>("/auth/profile", {
        method: "PUT",
        token,
        body: JSON.stringify(profile)
      });
      setUser(updated);
      toast.success("Đã cập nhật thông tin cá nhân");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể cập nhật thông tin");
    } finally {
      setSavingProfile(false);
    }
  }

  async function submitPassword(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    if (password.newPassword !== password.confirmPassword) {
      toast.error("Mật khẩu xác nhận không khớp");
      return;
    }
    setSavingPassword(true);
    try {
      await api<{ message: string }>("/auth/password", {
        method: "PUT",
        token,
        body: JSON.stringify({
          currentPassword: password.currentPassword,
          newPassword: password.newPassword
        })
      });
      setPassword({ currentPassword: "", newPassword: "", confirmPassword: "" });
      toast.success("Đã đổi mật khẩu");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể đổi mật khẩu");
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <AppShell>
      <PageHeader title="Cài đặt" subtitle="Cập nhật thông tin cá nhân và đổi mật khẩu đăng nhập." />
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Thông tin cá nhân">
          <form onSubmit={submitProfile} className="space-y-4">
            <label className="block text-sm font-semibold text-ink">
              Họ tên
              <Input className="mt-2" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} required />
            </label>
            <label className="block text-sm font-semibold text-ink">
              Email
              <Input className="mt-2" type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} required />
            </label>
            <Button disabled={savingProfile}><Save size={16} /> {savingProfile ? "Đang lưu..." : "Lưu thông tin"}</Button>
          </form>
        </Panel>
        <Panel title="Đổi mật khẩu">
          <form onSubmit={submitPassword} className="space-y-4">
            <label className="block text-sm font-semibold text-ink">
              Mật khẩu hiện tại
              <Input className="mt-2" type="password" value={password.currentPassword} onChange={(e) => setPassword({ ...password, currentPassword: e.target.value })} required />
            </label>
            <label className="block text-sm font-semibold text-ink">
              Mật khẩu mới
              <Input className="mt-2" type="password" value={password.newPassword} onChange={(e) => setPassword({ ...password, newPassword: e.target.value })} required />
            </label>
            <label className="block text-sm font-semibold text-ink">
              Xác nhận mật khẩu mới
              <Input className="mt-2" type="password" value={password.confirmPassword} onChange={(e) => setPassword({ ...password, confirmPassword: e.target.value })} required />
            </label>
            <Button disabled={savingPassword}><KeyRound size={16} /> {savingPassword ? "Đang đổi..." : "Đổi mật khẩu"}</Button>
          </form>
        </Panel>
      </div>
    </AppShell>
  );
}

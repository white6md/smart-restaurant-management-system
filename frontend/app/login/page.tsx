"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ChefHat } from "lucide-react";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { api } from "@/services/api";
import { useAuth } from "@/store/auth";
import type { User } from "@/types";

export default function LoginPage() {
  const router = useRouter();
  const { setSession, hydrate } = useAuth();
  const [email, setEmail] = useState("admin@smartbite.local");
  const [password, setPassword] = useState("password123");
  const [loading, setLoading] = useState(false);

  useEffect(() => hydrate(), [hydrate]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      const data = await api<{ token: string; user: User }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      setSession(data.token, data.user);
      toast.success("Chào mừng đến với SmartBite");
      router.push(data.user.role === "staff" ? "/kitchen" : "/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Đăng nhập thất bại");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-paper lg:grid-cols-[1fr_460px]">
      <section className="relative hidden overflow-hidden bg-ink lg:block">
        <img className="h-full w-full object-cover opacity-80" src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1600&q=80" alt="" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/50 to-transparent" />
        <div className="absolute left-12 top-12 max-w-2xl text-white">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-lg bg-mint shadow-lift">
            <ChefHat size={30} />
          </div>
          <h1 className="text-6xl font-semibold tracking-normal">SmartBite</h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-white/82">Vận hành nhà hàng thông minh từ gọi món bằng QR, bếp realtime, thanh toán đến phân tích doanh thu.</p>
        </div>
        <div className="absolute bottom-10 left-12 flex gap-3 text-sm text-white/80">
          <span className="rounded-full bg-white/12 px-4 py-2 backdrop-blur">Bếp realtime</span>
          <span className="rounded-full bg-white/12 px-4 py-2 backdrop-blur">Gọi món QR</span>
          <span className="rounded-full bg-white/12 px-4 py-2 backdrop-blur">Phân tích</span>
        </div>
      </section>
      <section className="flex items-center justify-center px-5">
        <form onSubmit={onSubmit} className="surface w-full max-w-sm p-7">
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-wide text-mint">Bảng điều khiển nhà hàng</p>
            <h2 className="mt-2 text-3xl font-semibold text-ink">Đăng nhập</h2>
          </div>
          <label className="mb-3 block text-sm font-medium">
            Email
            <Input className="mt-1" value={email} onChange={(event) => setEmail(event.target.value)} type="email" />
          </label>
          <label className="mb-5 block text-sm font-medium">
            Mật khẩu
            <Input className="mt-1" value={password} onChange={(event) => setPassword(event.target.value)} type="password" />
          </label>
          <Button disabled={loading} className="w-full">{loading ? "Đang đăng nhập..." : "Đăng nhập"}</Button>
          <div className="mt-4 rounded-md bg-smoke p-3 text-xs leading-5 text-steel">
            Sau khi seed dữ liệu, dùng admin@smartbite.local, manager@smartbite.local hoặc staff@smartbite.local với mật khẩu password123.
          </div>
        </form>
      </section>
    </main>
  );
}

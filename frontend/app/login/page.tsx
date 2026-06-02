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
      router.push(data.user.role === "staff" ? "/orders" : "/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Đăng nhập thất bại");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-ink">
      <img className="absolute inset-0 h-full w-full object-cover opacity-75" src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1800&q=80" alt="" />
      <div className="absolute inset-0 bg-ink/60" />
      <section className="relative z-10 flex min-h-screen items-center justify-center px-5 py-8">
        <form onSubmit={onSubmit} className="w-full max-w-md rounded-xl border border-white/20 bg-white/95 p-7 shadow-lift backdrop-blur-md sm:p-8">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-lg bg-mint text-white shadow-soft">
              <ChefHat size={30} />
            </div>
            <h1 className="text-3xl font-semibold tracking-normal text-[#101816]">SmartBite</h1>
            <p className="mt-2 text-sm font-medium leading-6 text-[#4b5b56]">Quản lý nhà hàng thông minh</p>
          </div>
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-[#101816]">Đăng nhập hệ thống</h2>
            <p className="mt-2 text-sm leading-6 text-[#4b5b56]">Truy cập bảng điều khiển để quản lý đơn hàng, bàn ăn và thực đơn.</p>
          </div>
          <label className="mb-3 block text-sm font-semibold text-[#1f2c28]">
            Email
            <Input className="mt-2 text-[#101816]" value={email} onChange={(event) => setEmail(event.target.value)} type="email" />
          </label>
          <label className="mb-5 block text-sm font-semibold text-[#1f2c28]">
            Mật khẩu
            <Input className="mt-2 text-[#101816]" value={password} onChange={(event) => setPassword(event.target.value)} type="password" />
          </label>
          <Button disabled={loading} className="h-12 w-full text-base">{loading ? "Đang đăng nhập..." : "Đăng nhập"}</Button>
        </form>
      </section>
    </main>
  );
}

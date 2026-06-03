"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { clsx } from "clsx";
import { LogOut } from "lucide-react";
import { navItems } from "@/lib/constants";
import { useAuth } from "@/store/auth";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, hydrate, logout } = useAuth();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!localStorage.getItem("smartbite-token")) router.replace("/login");
  }, [router]);

  const visibleNav = navItems.filter((item) => user && item.roles.includes(user.role) && item.href !== "/login");

  return (
    <div className="min-h-screen lg:flex">
      <aside className="border-b border-black/10 bg-ink text-white lg:fixed lg:inset-y-0 lg:w-72 lg:border-b-0 lg:border-r lg:border-white/10">
        <div className="flex h-16 items-center justify-between px-5 lg:h-24">
          <Link href="/dashboard" className="flex items-center gap-3 font-semibold">
            <span className="grid h-11 w-11 place-items-center rounded-md bg-mint text-sm text-white shadow-soft">SB</span>
            <span>
              <span className="block text-lg">SmartBite</span>
              <span className="block text-xs font-normal text-white/55">Quản lý quán mì cay</span>
            </span>
          </Link>
        </div>
        <nav className="flex gap-2 overflow-x-auto px-3 pb-3 lg:block lg:space-y-1.5 lg:overflow-visible lg:px-4">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "flex min-w-fit items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition lg:w-full",
                  active ? "bg-white text-ink shadow-soft" : "text-white/70 hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon size={18} /> {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="w-full px-4 py-5 lg:ml-72 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-5 flex flex-wrap items-center justify-end gap-3">
            {user ? (
              <div className="min-w-0 rounded-md border border-black/10 bg-white px-4 py-2 text-right shadow-sm">
                <div className="truncate text-sm font-semibold text-ink">{user.name}</div>
              </div>
            ) : null}
            <button
              onClick={() => {
                logout();
                router.push("/login");
              }}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-black/10 bg-white px-4 text-sm font-semibold text-ink shadow-sm transition hover:border-coral hover:text-coral"
            >
              <LogOut size={16} /> Đăng xuất
            </button>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

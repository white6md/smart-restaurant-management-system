"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { clsx } from "clsx";
import { navItems, roleLabels } from "@/lib/constants";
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

  const visibleNav = navItems.filter((item) => user && item.roles.includes(user.role));

  return (
    <div className="min-h-screen lg:flex">
      <aside className="border-b border-black/10 bg-ink text-white lg:fixed lg:inset-y-0 lg:w-72 lg:border-b-0 lg:border-r lg:border-white/10">
        <div className="flex h-16 items-center justify-between px-5 lg:h-24">
          <Link href="/dashboard" className="flex items-center gap-3 font-semibold">
            <span className="grid h-11 w-11 place-items-center rounded-md bg-mint text-sm text-white shadow-soft">SB</span>
            <span>
              <span className="block text-lg">SmartBite</span>
              <span className="block text-xs font-normal text-white/55">Quản lý nhà hàng</span>
            </span>
          </Link>
          <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-white/85 lg:hidden">{user?.role ? roleLabels[user.role] : ""}</span>
        </div>
        <nav className="flex gap-2 overflow-x-auto px-3 pb-3 lg:block lg:space-y-1.5 lg:overflow-visible lg:px-4">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            if (item.href === "/login") {
              return (
                <button
                  key={item.label}
                  onClick={() => {
                    logout();
                    router.push("/login");
                  }}
                  className="mt-2 flex min-w-fit items-center gap-3 rounded-md px-3 py-2.5 text-sm text-white/65 transition hover:bg-white/10 hover:text-white lg:w-full"
                >
                  <Icon size={18} /> {item.label}
                </button>
              );
            }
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
        {user ? (
          <div className="mx-4 mb-5 mt-3 hidden rounded-lg border border-white/10 bg-white/5 p-3 lg:block">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-white/55">{user.email}</p>
            <p className="mt-2 inline-flex rounded-full bg-amber/20 px-2.5 py-1 text-xs font-semibold text-amber">{roleLabels[user.role]}</p>
          </div>
        ) : null}
      </aside>
      <main className="w-full px-4 py-5 lg:ml-72 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  );
}

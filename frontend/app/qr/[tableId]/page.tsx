"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Minus, Plus, Send, Search, ShoppingCart } from "lucide-react";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { StatusBadge } from "@/components/StatusBadge";
import { useSocket } from "@/hooks/useSocket";
import { formatCurrency } from "@/lib/format";
import { statusLabels } from "@/lib/constants";
import { api } from "@/services/api";
import type { MenuItem, Order, Table } from "@/types";

type CartItem = MenuItem & { quantity: number; note?: string };

export default function QrMenuPage({ params }: { params: { tableId: string } }) {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [table, setTable] = useState<Table | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [order, setOrder] = useState<Order | null>(null);
  const socket = useSocket({ type: "table", id: params.tableId });

  useEffect(() => {
    api<Table>(`/tables/public/${params.tableId}?token=${token}`).then(setTable).catch(() => toast.error("Mã QR của bàn không hợp lệ"));
    api<{ data: MenuItem[] }>(`/menu?available=true&search=${encodeURIComponent(search)}`).then((data) => setMenu(data.data));
  }, [params.tableId, search, token]);

  useEffect(() => {
    socket.on("order:update", (updated: Order) => {
      if (updated.status === "paid") {
        setOrder(null);
        toast.success("Đơn hàng đã thanh toán");
        return;
      }
      setOrder(updated);
    });
    return () => {
      socket.off("order:update");
    };
  }, [socket]);

  const total = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);

  function add(item: MenuItem) {
    setCart((value) => {
      const existing = value.find((cartItem) => cartItem._id === item._id);
      if (existing) return value.map((cartItem) => cartItem._id === item._id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem);
      return [...value, { ...item, quantity: 1 }];
    });
  }

  function remove(item: CartItem) {
    setCart((value) => value.flatMap((cartItem) => {
      if (cartItem._id !== item._id) return [cartItem];
      return cartItem.quantity > 1 ? [{ ...cartItem, quantity: cartItem.quantity - 1 }] : [];
    }));
  }

  async function submit() {
    const created = await api<Order>("/orders/public", {
      method: "POST",
      body: JSON.stringify({
        table: params.tableId,
        token,
        items: cart.map((item) => ({ menuItem: item._id, quantity: item.quantity, note: item.note }))
      })
    });
    setOrder(created);
    setCart([]);
    toast.success("Đã gửi đơn đến nhân viên");
  }

  return (
    <main className="min-h-screen bg-paper">
      <header className="sticky top-0 z-10 border-b border-black/10 bg-white/90 px-4 py-3 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-mint">Thực đơn QR SmartBite</p>
            <h1 className="text-2xl font-semibold text-ink">Bàn {table?.number || "..."}</h1>
          </div>
          {order ? <StatusBadge status={order.status} /> : null}
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[1fr_360px]">
        <section>
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-black/10 bg-white px-3 shadow-sm">
            <Search size={18} className="text-steel" />
            <Input className="border-0 px-0 focus:border-0" placeholder="Tìm món..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {menu.map((item) => (
              <article key={item._id} className="surface group overflow-hidden">
                <img className="h-48 w-full object-cover transition duration-300 group-hover:scale-105" src={item.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80"} alt="" />
                <div className="p-4">
                  <div className="flex justify-between gap-3">
                    <h2 className="font-semibold">{item.name}</h2>
                    <span className="rounded-full bg-sage px-2.5 py-1 text-sm font-semibold text-mint">{formatCurrency(item.price)}</span>
                  </div>
                  <p className="mt-2 min-h-10 text-sm leading-5 text-steel">{item.description}</p>
                  <Button className="mt-4 w-full" onClick={() => add(item)}><Plus size={16} /> Thêm vào giỏ</Button>
                </div>
              </article>
            ))}
          </div>
        </section>
        <aside className="surface h-fit p-5 lg:sticky lg:top-20">
          {order ? (
            <div className="mb-5 rounded-lg border border-black/10 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-ink">Theo dõi đơn hàng</p>
                  <p className="mt-1 text-xs text-steel">Trạng thái hiện tại: {statusLabels[order.status]}</p>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <div className="space-y-2">
                {order.items.map((item) => (
                  <div key={`${order._id}-${item.menuItem}-${item.name}`} className="flex justify-between rounded-md bg-smoke/70 p-2 text-sm">
                    <span>{item.quantity} x {item.name}</span>
                    <span className="font-semibold">{formatCurrency(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex justify-between border-t border-black/10 pt-3 text-sm">
                <span className="font-semibold">Tổng đơn</span>
                <span className="font-semibold text-mint">{formatCurrency(order.totalPrice)}</span>
              </div>
            </div>
          ) : null}
          <div className="mb-4 flex items-center gap-2">
            <ShoppingCart size={18} className="text-mint" />
            <h2 className="font-semibold">Giỏ hàng</h2>
          </div>
          <div className="space-y-3">
            {cart.map((item) => (
              <div key={item._id} className="rounded-md bg-smoke/70 p-3">
                <div className="flex justify-between text-sm font-medium">
                  <span>{item.name}</span>
                  <span>{formatCurrency(item.price * item.quantity)}</span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <button className="grid h-8 w-8 place-items-center rounded-md border bg-white" onClick={() => remove(item)}><Minus size={14} /></button>
                  <span className="w-6 text-center">{item.quantity}</span>
                  <button className="grid h-8 w-8 place-items-center rounded-md border bg-white" onClick={() => add(item)}><Plus size={14} /></button>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-black/10 pt-4">
            <span className="font-semibold">Tổng cộng</span>
            <span className="text-xl font-semibold text-mint">{formatCurrency(total)}</span>
          </div>
          <Button className="mt-4 w-full" disabled={!cart.length} onClick={submit}><Send size={16} /> Xác nhận đơn hàng</Button>
        </aside>
      </div>
    </main>
  );
}

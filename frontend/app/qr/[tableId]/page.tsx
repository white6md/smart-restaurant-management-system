"use client";

import { use, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Minus, Plus, Send, Search, ShoppingCart, X } from "lucide-react";
import { Button } from "@/components/Button";
import { Input, Textarea } from "@/components/Input";
import { StatusBadge } from "@/components/StatusBadge";
import { useSocket } from "@/hooks/useSocket";
import { formatCurrency } from "@/lib/format";
import { statusLabels } from "@/lib/constants";
import { api } from "@/services/api";
import type { MenuItem, Order, Table } from "@/types";

type CartItem = MenuItem & { quantity: number; note?: string };
const categoryOrder = ["Món chính", "Topping", "Nước uống"];

export default function QrMenuPage({ params }: { params: Promise<{ tableId: string }> }) {
  const { tableId } = use(params);
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [table, setTable] = useState<Table | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loadingTable, setLoadingTable] = useState(true);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [tableError, setTableError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [selectedQuantities, setSelectedQuantities] = useState<Record<string, number>>({});
  const [spiceLevels, setSpiceLevels] = useState<Record<string, string>>({});
  const [spicePickerItem, setSpicePickerItem] = useState<MenuItem | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [orderOpen, setOrderOpen] = useState(false);
  const socket = useSocket({ type: "table", id: tableId });

  useEffect(() => {
    setLoadingTable(true);
    setTableError("");
    api<Table>(`/tables/public/${tableId}?token=${token}`)
      .then(setTable)
      .catch((error) => {
        const message = error instanceof Error ? error.message : "Mã QR của bàn không hợp lệ";
        setTableError(message);
        toast.error(message);
      })
      .finally(() => setLoadingTable(false));
  }, [tableId, token]);

  useEffect(() => {
    setLoadingMenu(true);
    api<{ data: MenuItem[] }>(`/menu?available=true&limit=100&search=${encodeURIComponent(search)}`)
      .then((data) => setMenu(data.data))
      .catch(() => toast.error("Không tải được thực đơn"))
      .finally(() => setLoadingMenu(false));
  }, [search]);

  useEffect(() => {
    socket.on("order:update", (updated: Order) => {
      if (updated.status === "paid") {
        setOrder(null);
        setOrderOpen(false);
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
  const cartQuantity = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const groupedMenu = useMemo(() => {
    const groups = new Map<string, MenuItem[]>();
    const filteredMenu = categoryFilter ? menu.filter((item) => item.category?.name === categoryFilter) : menu;
    filteredMenu.forEach((item) => {
      const name = item.category?.name || "Khác";
      groups.set(name, [...(groups.get(name) || []), item]);
    });

    return [...groups.entries()].sort(([left], [right]) => {
      const leftIndex = categoryOrder.indexOf(left);
      const rightIndex = categoryOrder.indexOf(right);
      if (leftIndex === -1 && rightIndex === -1) return left.localeCompare(right);
      if (leftIndex === -1) return 1;
      if (rightIndex === -1) return -1;
      return leftIndex - rightIndex;
    });
  }, [menu, categoryFilter]);

  function selectedQuantityOf(itemId: string) {
    return selectedQuantities[itemId] || 1;
  }

  function isSpicyNoodle(item: MenuItem) {
    return item.name.toLowerCase().includes("mì cay");
  }

  function spiceLevelOf(itemId: string) {
    return spiceLevels[itemId] || "1";
  }

  function buildSpiceNote(item: MenuItem, note?: string) {
    if (!isSpicyNoodle(item)) return note;
    const spiceNote = `Cấp độ cay: ${spiceLevelOf(item._id)}`;
    return note ? `${spiceNote}. ${note}` : spiceNote;
  }

  function increaseSelectedQuantity(itemId: string) {
    setSelectedQuantities((value) => ({ ...value, [itemId]: selectedQuantityOf(itemId) + 1 }));
  }

  function decreaseSelectedQuantity(itemId: string) {
    setSelectedQuantities((value) => ({ ...value, [itemId]: Math.max(1, selectedQuantityOf(itemId) - 1) }));
  }

  function addToCart(item: MenuItem) {
    const quantity = selectedQuantityOf(item._id);
    setCart((value) => {
      const existing = value.find((cartItem) => cartItem._id === item._id);
      if (existing) return value.map((cartItem) => cartItem._id === item._id ? { ...cartItem, quantity: cartItem.quantity + quantity } : cartItem);
      return [...value, { ...item, quantity }];
    });
    toast.success("Đã thêm vào giỏ");
  }

  function handleAddClick(item: MenuItem) {
    if (isSpicyNoodle(item)) {
      setSpicePickerItem(item);
      return;
    }
    addToCart(item);
  }

  function remove(item: CartItem) {
    setCart((value) => value.flatMap((cartItem) => {
      if (cartItem._id !== item._id) return [cartItem];
      return cartItem.quantity > 1 ? [{ ...cartItem, quantity: cartItem.quantity - 1 }] : [];
    }));
  }

  function updateNote(itemId: string, note: string) {
    setCart((value) => value.map((item) => item._id === itemId ? { ...item, note } : item));
  }

  function updateSpiceLevel(item: CartItem, level: string) {
    setSpiceLevels((value) => ({ ...value, [item._id]: level }));
  }

  async function submit() {
    const created = await api<Order>("/orders/public", {
      method: "POST",
      body: JSON.stringify({
        table: tableId,
        token,
        items: cart.map((item) => ({ menuItem: item._id, quantity: item.quantity, note: buildSpiceNote(item, item.note) }))
      })
    });
    setOrder(created);
    setCart([]);
    setCartOpen(false);
    toast.success("Đã gửi đơn đến nhân viên");
  }

  return (
    <main className="min-h-screen bg-paper">
      <header className="sticky top-0 z-10 border-b border-black/10 bg-white/90 px-4 py-3 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-mint">Mì Cay Xê Un</p>
            <h1 className="text-2xl font-semibold text-ink">Bàn {table?.number || "..."}</h1>
          </div>
          {order ? (
            <div className="flex flex-col items-end gap-2 sm:flex-row sm:items-center">
              <StatusBadge status={order.status} />
              <button
                type="button"
                className="inline-flex h-10 items-center justify-center rounded-md bg-ink px-3 text-sm font-semibold text-white shadow-sm transition hover:bg-mint"
                onClick={() => setOrderOpen(true)}
              >
                Đơn hàng của tôi
              </button>
            </div>
          ) : null}
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-6">
        {tableError ? (
          <section className="surface mb-5 p-5">
            <h2 className="text-lg font-semibold text-ink">Không mở được bàn từ mã QR</h2>
            <p className="mt-2 text-sm text-steel">{tableError}</p>
          </section>
        ) : null}
        <section>
          {loadingTable ? (
            <div className="mb-5 rounded-lg border border-black/10 bg-white p-4 text-sm text-steel shadow-sm">Đang tải thông tin bàn...</div>
          ) : null}
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-black/10 bg-white px-3 shadow-sm">
            <Search size={18} className="text-steel" />
            <Input className="border-0 px-0 focus:border-0" placeholder="Tìm món..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
            {["", "Món chính", "Topping", "Nước uống"].map((category) => (
              <button
                key={category || "all"}
                type="button"
                className={categoryFilter === category ? "h-10 min-w-fit rounded-md bg-ink px-4 text-sm font-semibold text-white shadow-sm" : "h-10 min-w-fit rounded-md border border-black/10 bg-white px-4 text-sm font-semibold text-ink shadow-sm"}
                onClick={() => setCategoryFilter(category)}
              >
                {category || "Tất cả"}
              </button>
            ))}
          </div>
          {loadingMenu ? (
            <div className="rounded-lg border border-black/10 bg-white p-4 text-sm text-steel shadow-sm">Đang tải thực đơn...</div>
          ) : null}
          <div className="space-y-8">
            {groupedMenu.map(([categoryName, items]) => (
              <section key={categoryName}>
                <h2 className="mb-4 text-xl font-semibold text-ink">{categoryName}</h2>
                <div className="grid grid-cols-2 gap-3 sm:gap-5">
                  {items.map((item) => (
                    <article key={item._id} className="surface group overflow-hidden">
                      <img className="h-32 w-full object-cover transition duration-300 group-hover:scale-105 sm:h-48" src={item.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80"} alt="" />
                      <div className="p-3 sm:p-4">
                        <div className="flex flex-col gap-2 sm:flex-row sm:justify-between sm:gap-3">
                          <h3 className="text-sm font-semibold leading-5 text-ink sm:text-base">{item.name}</h3>
                          <span className="w-fit rounded-full bg-sage px-2 py-1 text-xs font-semibold text-mint sm:px-2.5 sm:text-sm">{formatCurrency(item.price)}</span>
                        </div>
                        <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-steel sm:text-sm">{item.description}</p>
                        <div className="mt-4 flex flex-col gap-2">
                          <div className="flex h-10 w-full items-center justify-center rounded-md border border-black/10 bg-white">
                            <button className="grid h-10 w-9 place-items-center text-ink disabled:cursor-not-allowed disabled:opacity-40 sm:w-10" disabled={selectedQuantityOf(item._id) === 1} onClick={() => decreaseSelectedQuantity(item._id)}><Minus size={14} /></button>
                            <span className="w-7 text-center text-sm font-semibold text-ink sm:w-8">{selectedQuantityOf(item._id)}</span>
                            <button className="grid h-10 w-9 place-items-center text-ink sm:w-10" onClick={() => increaseSelectedQuantity(item._id)}><Plus size={14} /></button>
                          </div>
                          <Button className="w-full px-2 text-xs sm:text-sm" onClick={() => handleAddClick(item)}><Plus size={16} /> Thêm vào giỏ</Button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </section>
      </div>
      {orderOpen && order ? (
        <div className="fixed inset-0 z-40 flex items-end bg-ink/50 px-4 py-5 sm:items-center sm:justify-center">
          <div className="w-full max-w-lg rounded-lg bg-white p-5 shadow-lift">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 className="font-semibold text-ink">Đơn hàng của tôi</h2>
                <p className="mt-1 text-sm text-steel">Trạng thái hiện tại: {statusLabels[order.status]}</p>
              </div>
              <button type="button" className="grid h-9 w-9 place-items-center rounded-md text-steel transition hover:bg-smoke hover:text-ink" onClick={() => setOrderOpen(false)} aria-label="Đóng đơn hàng">
                <X size={18} />
              </button>
            </div>
            <div className="mb-4">
              <StatusBadge status={order.status} />
            </div>
            <div className="max-h-[55vh] space-y-2 overflow-y-auto pr-1">
              {order.items.map((item) => (
                <div key={`${order._id}-${item.menuItem}-${item.name}`} className="rounded-md bg-smoke/70 p-3 text-sm">
                  <div className="flex justify-between gap-3">
                    <span>{item.quantity} x {item.name}</span>
                    <span className="font-semibold">{formatCurrency(item.price * item.quantity)}</span>
                  </div>
                  {item.note ? <p className="mt-1 text-steel">{item.note}</p> : null}
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-between border-t border-black/10 pt-4">
              <span className="font-semibold">Tổng đơn</span>
              <span className="font-semibold text-mint">{formatCurrency(order.totalPrice)}</span>
            </div>
          </div>
        </div>
      ) : null}
      {cart.length ? (
        <button
          type="button"
          className="fixed bottom-5 right-5 z-30 inline-flex h-14 w-14 items-center justify-center rounded-full bg-ink text-white shadow-lift transition hover:bg-mint"
          onClick={() => setCartOpen(true)}
          aria-label="Mở giỏ hàng"
        >
          <ShoppingCart size={22} />
          <span className="absolute -right-1 -top-1 grid h-6 min-w-6 place-items-center rounded-full bg-coral px-1 text-xs font-semibold text-white">{cartQuantity}</span>
        </button>
      ) : null}
      {cartOpen ? (
        <div className="fixed inset-0 z-40 flex items-end bg-ink/50 px-4 py-5 sm:items-center sm:justify-center">
          <div className="w-full max-w-lg rounded-lg bg-white p-5 shadow-lift">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <ShoppingCart size={18} className="text-mint" />
                <h2 className="font-semibold text-ink">Thông tin đơn hàng</h2>
              </div>
              <button type="button" className="grid h-9 w-9 place-items-center rounded-md text-steel transition hover:bg-smoke hover:text-ink" onClick={() => setCartOpen(false)} aria-label="Đóng giỏ hàng">
                <X size={18} />
              </button>
            </div>
            <div className="max-h-[55vh] space-y-3 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item._id} className="rounded-md bg-smoke/70 p-3">
                  <div className="flex justify-between gap-3 text-sm font-medium">
                    <span>{item.name}</span>
                    <span>{formatCurrency(item.price * item.quantity)}</span>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <button className="grid h-8 w-8 place-items-center rounded-md border bg-white" onClick={() => remove(item)}><Minus size={14} /></button>
                    <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                    <button className="grid h-8 w-8 place-items-center rounded-md border bg-white" onClick={() => setCart((value) => value.map((cartItem) => cartItem._id === item._id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem))}><Plus size={14} /></button>
                  </div>
                  {isSpicyNoodle(item) ? (
                    <div className="mt-3 rounded-md border border-black/10 bg-white px-3 py-2">
                      <span className="text-xs font-semibold text-steel">Cấp độ cay</span>
                      <p className="mt-1 text-sm font-semibold text-ink">Cấp độ {spiceLevelOf(item._id)}</p>
                    </div>
                  ) : null}
                  <Textarea className="mt-3 min-h-20" placeholder="Ghi chú cho món này" value={item.note || ""} onChange={(event) => updateNote(item._id, event.target.value)} />
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-black/10 pt-4">
              <span className="font-semibold">Tổng cộng</span>
              <span className="text-xl font-semibold text-mint">{formatCurrency(total)}</span>
            </div>
            <Button className="mt-4 w-full" disabled={!cart.length} onClick={submit}><Send size={16} /> Xác nhận đơn hàng</Button>
          </div>
        </div>
      ) : null}
      {spicePickerItem ? (
        <div className="fixed inset-0 z-50 flex items-end bg-ink/50 px-4 py-5 sm:items-center sm:justify-center">
          <div className="w-full max-w-sm rounded-lg bg-white p-5 shadow-lift">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-semibold text-ink">Chọn cấp độ cay</h2>
                <p className="mt-1 text-sm text-steel">{spicePickerItem.name}</p>
              </div>
              <button type="button" className="grid h-9 w-9 place-items-center rounded-md text-steel transition hover:bg-smoke hover:text-ink" onClick={() => setSpicePickerItem(null)} aria-label="Đóng chọn cấp độ cay">
                <X size={18} />
              </button>
            </div>
            <label className="block space-y-1.5">
              <span className="text-sm font-semibold text-ink">Cấp độ cay</span>
              <select
                className="h-11 w-full rounded-md border border-black/10 bg-white px-3 text-sm outline-none focus:border-mint focus:ring-4 focus:ring-mint/10"
                value={spiceLevelOf(spicePickerItem._id)}
                onChange={(event) => setSpiceLevels((value) => ({ ...value, [spicePickerItem._id]: event.target.value }))}
              >
                {[1, 2, 3, 4, 5, 6, 7].map((level) => <option key={level} value={level}>Cấp độ {level}</option>)}
              </select>
            </label>
            <div className="mt-5 flex gap-2">
              <Button type="button" className="flex-1 bg-white !text-ink ring-1 ring-black/10 hover:bg-smoke hover:!text-ink" onClick={() => setSpicePickerItem(null)}>
                Hủy
              </Button>
              <Button
                type="button"
                className="flex-1"
                onClick={() => {
                  addToCart(spicePickerItem);
                  setSpicePickerItem(null);
                }}
              >
                <Plus size={16} /> Xác nhận
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}

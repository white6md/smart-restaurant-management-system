export type Role = "admin" | "manager" | "staff";
export type OrderStatus = "pending" | "preparing" | "ready" | "served" | "paid" | "cancelled";
export type TableStatus = "available" | "occupied" | "reserved" | "cleaning";

export type User = { _id: string; name: string; email: string; role: Role; isActive: boolean; phone?: string };
export type Category = { _id: string; name: string; description?: string; isActive: boolean };
export type MenuItem = { _id: string; name: string; description: string; price: number; category: Category; image?: string; isAvailable: boolean };
export type Table = { _id: string; number: string; capacity: number; status: TableStatus; qrCode?: string; qrToken?: string };
export type OrderItem = { menuItem: string; name: string; price: number; quantity: number; note?: string };
export type Order = { _id: string; table: Table; items: OrderItem[]; totalPrice: number; status: OrderStatus; customerName?: string; note?: string; createdAt: string };
export type Payment = { _id: string; order: Order; amount: number; method: "cash" | "card" | "e-wallet"; status: string; createdAt: string };

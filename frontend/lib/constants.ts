import { Activity, Boxes, ChefHat, CreditCard, LayoutDashboard, LogOut, MenuSquare, Table2, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Role } from "@/types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
export const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000";

type NavItem = { href: string; label: string; icon: LucideIcon; roles: Role[] };

export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Tổng quan", icon: LayoutDashboard, roles: ["admin", "manager"] },
  { href: "/menu", label: "Thực đơn", icon: MenuSquare, roles: ["admin", "manager"] },
  { href: "/tables", label: "Bàn ăn", icon: Table2, roles: ["admin", "manager", "staff"] },
  { href: "/kitchen", label: "Bếp", icon: ChefHat, roles: ["admin", "manager", "staff"] },
  { href: "/payments", label: "Thanh toán", icon: CreditCard, roles: ["admin", "manager", "staff"] },
  { href: "/inventory", label: "Kho nguyên liệu", icon: Boxes, roles: ["admin", "manager"] },
  { href: "/users", label: "Tài khoản", icon: Users, roles: ["admin"] },
  { href: "/activity", label: "Nhật ký", icon: Activity, roles: ["admin"] },
  { href: "/login", label: "Đăng xuất", icon: LogOut, roles: ["admin", "manager", "staff"] }
];

export const statusColors: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  preparing: "bg-blue-100 text-blue-800",
  ready: "bg-mint/15 text-mint",
  served: "bg-slate-100 text-slate-800",
  paid: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-800",
  available: "bg-emerald-100 text-emerald-800",
  occupied: "bg-coral/15 text-coral",
  reserved: "bg-purple-100 text-purple-800",
  cleaning: "bg-sky-100 text-sky-800"
};

export const statusLabels: Record<string, string> = {
  pending: "Chờ xử lý",
  preparing: "Đang chuẩn bị",
  ready: "Sẵn sàng",
  served: "Đã phục vụ",
  paid: "Đã thanh toán",
  cancelled: "Đã hủy",
  available: "Trống",
  occupied: "Đang dùng",
  reserved: "Đã đặt",
  cleaning: "Đang dọn"
};

export const roleLabels: Record<string, string> = {
  admin: "Quản trị",
  manager: "Quản lý",
  staff: "Nhân viên"
};

export const paymentMethodLabels: Record<string, string> = {
  cash: "Tiền mặt",
  card: "Thẻ",
  "e-wallet": "Ví điện tử"
};

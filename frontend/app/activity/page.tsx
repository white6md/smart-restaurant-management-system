"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { roleLabels } from "@/lib/constants";
import { api } from "@/services/api";
import { useAuth } from "@/store/auth";

type Activity = { _id: string; actor?: { name: string; email: string; role: string }; action: string; entity?: string; createdAt: string };

const actionLabels: Record<string, string> = {
  "user.create": "Tạo tài khoản",
  "user.update": "Cập nhật tài khoản",
  "user.toggle": "Khóa/mở tài khoản",
  "user.delete": "Xóa tài khoản",
  "category.create": "Tạo danh mục",
  "category.update": "Cập nhật danh mục",
  "category.delete": "Xóa danh mục",
  "menu.create": "Tạo món ăn",
  "menu.update": "Cập nhật món ăn",
  "menu.delete": "Xóa món ăn",
  "table.create": "Tạo bàn",
  "table.update": "Cập nhật bàn",
  "table.delete": "Xóa bàn",
  "order.create": "Tạo đơn hàng",
  "order.status": "Cập nhật trạng thái đơn",
  "payment.create": "Tạo thanh toán",
  "seed.run": "Khởi tạo dữ liệu mẫu"
};

export default function ActivityPage() {
  const { token, hydrate } = useAuth();
  const [logs, setLogs] = useState<Activity[]>([]);

  useEffect(() => hydrate(), [hydrate]);
  useEffect(() => {
    if (token) api<Activity[]>("/activity", { token }).then(setLogs).catch(() => null);
  }, [token]);

  return (
    <AppShell>
      <PageHeader title="Nhật ký hoạt động" subtitle="Theo dõi các thao tác quan trọng trong hệ thống dành cho quản trị viên." />
      <Panel>
        <div className="overflow-x-auto">
          <table className="table-clean min-w-[720px]">
            <thead><tr><th>Thời gian</th><th>Người thao tác</th><th>Hành động</th><th>Đối tượng</th></tr></thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log._id}>
                  <td>{new Date(log.createdAt).toLocaleString()}</td>
                  <td>{log.actor ? `${log.actor.name} (${roleLabels[log.actor.role] || log.actor.role})` : "Hệ thống"}</td>
                  <td>{actionLabels[log.action] || log.action}</td>
                  <td>{log.entity || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </AppShell>
  );
}

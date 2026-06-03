"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CalendarDays, ReceiptText, TrendingUp, WalletCards } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/Button";
import { Input, Select } from "@/components/Input";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { StatCard } from "@/components/StatCard";
import { formatCurrency } from "@/lib/format";
import { api } from "@/services/api";
import { useAuth } from "@/store/auth";
import type { Payment } from "@/types";

type Period = "day" | "month" | "year";
type RevenueTab = "revenue" | "invoices";
const invoicePageSize = 10;

type RevenueReport = {
  period: Period;
  label: string;
  totalRevenue: number;
  totalPayments: number;
  averageRevenue: number;
  series: { label: string; revenue: number; payments: number }[];
  payments: Payment[];
};

function currentValue(period: Period) {
  const now = new Date();
  if (period === "day") return now.toISOString().slice(0, 10);
  if (period === "year") return String(now.getFullYear());
  return now.toISOString().slice(0, 7);
}

function valueInputType(period: Period) {
  if (period === "day") return "date";
  if (period === "year") return "number";
  return "month";
}

function periodLabel(period: Period) {
  if (period === "day") return "Ngày";
  if (period === "year") return "Năm";
  return "Tháng";
}

function monthOptions() {
  const year = new Date().getFullYear();
  return Array.from({ length: 12 }, (_, index) => {
    const month = String(index + 1).padStart(2, "0");
    return { value: `${year}-${month}`, label: `Tháng ${index + 1}/${year}` };
  });
}

function PeriodValueControl({
  period,
  value,
  onChange
}: {
  period: Period;
  value: string;
  onChange: (value: string) => void;
}) {
  if (period === "month") {
    return (
      <Select className="h-12" value={value} onChange={(event) => onChange(event.target.value)}>
        {monthOptions().map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </Select>
    );
  }

  return (
    <Input
      className="h-12"
      type={valueInputType(period)}
      min={period === "year" ? "2020" : undefined}
      max={period === "year" ? "2100" : undefined}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

export default function RevenuePage() {
  const router = useRouter();
  const { token, user, hydrate } = useAuth();
  const [period, setPeriod] = useState<Period>("month");
  const [value, setValue] = useState(currentValue("month"));
  const [data, setData] = useState<RevenueReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [invoicePeriod, setInvoicePeriod] = useState<Period>("month");
  const [invoiceValue, setInvoiceValue] = useState(currentValue("month"));
  const [invoiceData, setInvoiceData] = useState<RevenueReport | null>(null);
  const [invoiceLoading, setInvoiceLoading] = useState(false);
  const [invoicePage, setInvoicePage] = useState(1);
  const [activeTab, setActiveTab] = useState<RevenueTab>("revenue");

  useEffect(() => hydrate(), [hydrate]);

  useEffect(() => {
    if (user && user.role !== "manager") router.replace("/dashboard");
  }, [router, user]);

  useEffect(() => {
    setValue(currentValue(period));
  }, [period]);

  useEffect(() => {
    setInvoiceValue(currentValue(invoicePeriod));
  }, [invoicePeriod]);

  useEffect(() => {
    setInvoicePage(1);
  }, [invoicePeriod, invoiceValue]);

  async function load() {
    if (!token || user?.role !== "manager") return;
    setLoading(true);
    try {
      const query = new URLSearchParams({ period, value });
      setData(await api<RevenueReport>(`/dashboard/revenue?${query.toString()}`, { token }));
    } finally {
      setLoading(false);
    }
  }

  async function loadInvoices() {
    if (!token || user?.role !== "manager") return;
    setInvoiceLoading(true);
    try {
      const query = new URLSearchParams({ period: invoicePeriod, value: invoiceValue });
      setInvoiceData(await api<RevenueReport>(`/dashboard/revenue?${query.toString()}`, { token }));
    } finally {
      setInvoiceLoading(false);
    }
  }

  useEffect(() => {
    load().catch(() => null);
  }, [token, user?.role, period, value]);

  useEffect(() => {
    loadInvoices().catch(() => null);
  }, [token, user?.role, invoicePeriod, invoiceValue]);

  const chartData = useMemo(
    () => (data?.series || []).map((item) => ({ ...item, doanhThu: item.revenue })),
    [data?.series]
  );
  const invoicePayments = invoiceData?.payments || [];
  const invoiceTotalPages = Math.max(1, Math.ceil(invoicePayments.length / invoicePageSize));
  const invoiceCurrentPage = Math.min(invoicePage, invoiceTotalPages);
  const invoiceStartIndex = (invoiceCurrentPage - 1) * invoicePageSize;
  const paginatedInvoicePayments = invoicePayments.slice(invoiceStartIndex, invoiceStartIndex + invoicePageSize);

  return (
    <AppShell>
      <PageHeader title="Doanh thu" subtitle="Theo dõi doanh thu đã thanh toán theo ngày, tháng hoặc năm." />

      <Panel className="mt-5">
        <div className="inline-grid w-full grid-cols-2 rounded-md bg-smoke p-1 sm:w-fit">
          <button
            type="button"
            className={`h-10 rounded-md px-4 text-sm font-semibold transition ${activeTab === "revenue" ? "bg-ink text-white shadow-sm" : "text-steel hover:text-ink"}`}
            onClick={() => setActiveTab("revenue")}
          >
            Doanh thu
          </button>
          <button
            type="button"
            className={`h-10 rounded-md px-4 text-sm font-semibold transition ${activeTab === "invoices" ? "bg-ink text-white shadow-sm" : "text-steel hover:text-ink"}`}
            onClick={() => setActiveTab("invoices")}
          >
            Chi tiết hóa đơn
          </button>
        </div>
      </Panel>

      {activeTab === "revenue" ? (
        <>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <StatCard label="Tổng doanh thu" value={formatCurrency(data?.totalRevenue || 0)} icon={WalletCards} />
            <StatCard label="Hóa đơn" value={data?.totalPayments || 0} icon={ReceiptText} />
            <StatCard label="Trung bình" value={formatCurrency(data?.averageRevenue || 0)} icon={TrendingUp} />
          </div>

          <Panel className="mt-5">
            <div className="grid gap-4 lg:grid-cols-[220px_220px_minmax(220px,1fr)] lg:items-end">
              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-ink">Xem theo:</span>
                <Select className="h-12" value={period} onChange={(event) => setPeriod(event.target.value as Period)}>
                  <option value="day">Theo ngày</option>
                  <option value="month">Theo tháng</option>
                  <option value="year">Theo năm</option>
                </Select>
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-ink">{periodLabel(period)}:</span>
                <PeriodValueControl period={period} value={value} onChange={setValue} />
              </label>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center lg:justify-end">
                <div className="rounded-md bg-smoke px-4 py-2 text-sm font-medium text-steel">
                  Kỳ đang xem: <span className="font-semibold text-ink">{data?.label || value}</span>
                </div>
                <Button type="button" className="h-12 w-full bg-white !text-ink ring-1 ring-black/10 hover:bg-smoke hover:!text-ink sm:w-fit" onClick={() => load()} disabled={loading}>
                  <CalendarDays size={16} /> {loading ? "Đang tải..." : "Lọc doanh thu"}
                </Button>
              </div>
            </div>
          </Panel>

          <Panel title="Biểu đồ doanh thu" className="mt-5">
            <div className="h-[340px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 12, left: 6, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(amount) => `${Number(amount) / 1000}k`} />
                  <Tooltip formatter={(amount) => formatCurrency(Number(amount))} />
                  <Bar dataKey="doanhThu" fill="#2f8f72" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </>
      ) : (
        <>
          <Panel className="mt-5">
            <div className="grid gap-4 lg:grid-cols-[220px_220px_minmax(220px,1fr)] lg:items-end">
              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-ink">Lọc theo:</span>
                <Select className="h-12" value={invoicePeriod} onChange={(event) => setInvoicePeriod(event.target.value as Period)}>
                  <option value="day">Theo ngày</option>
                  <option value="month">Theo tháng</option>
                  <option value="year">Theo năm</option>
                </Select>
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-ink">{periodLabel(invoicePeriod)}:</span>
                <PeriodValueControl period={invoicePeriod} value={invoiceValue} onChange={setInvoiceValue} />
              </label>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center lg:justify-end">
                <div className="rounded-md bg-smoke px-4 py-2 text-sm font-medium text-steel">
                  Kỳ hóa đơn: <span className="font-semibold text-ink">{invoiceData?.label || invoiceValue}</span>
                </div>
                <Button type="button" className="h-12 w-full bg-white !text-ink ring-1 ring-black/10 hover:bg-smoke hover:!text-ink sm:w-fit" onClick={() => loadInvoices()} disabled={invoiceLoading}>
                  <CalendarDays size={16} /> {invoiceLoading ? "Đang tải..." : "Lọc hóa đơn"}
                </Button>
              </div>
            </div>
          </Panel>

          <Panel title="Chi tiết hóa đơn" className="mt-5">
            <div className="overflow-x-auto">
              <table className="table-clean min-w-[760px]">
                <thead>
                  <tr>
                    <th>Thời gian</th>
                    <th>Bàn</th>
                    <th>Nhân viên</th>
                    <th>Phương thức</th>
                    <th className="text-right">Số tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedInvoicePayments.map((payment) => (
                    <tr key={payment._id}>
                      <td>{new Date(payment.createdAt).toLocaleString()}</td>
                      <td>{payment.order?.table?.number ? `Bàn ${payment.order.table.number}` : "-"}</td>
                      <td>{payment.handledBy?.name || "-"}</td>
                      <td>Tiền mặt</td>
                      <td className="text-right font-semibold text-ink">{formatCurrency(payment.amount)}</td>
                    </tr>
                  ))}
                  {invoiceData && invoiceData.payments.length === 0 ? (
                    <tr>
                      <td className="py-8 text-center text-steel" colSpan={5}>Chưa có hóa đơn trong thời gian đã chọn.</td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </Panel>
          {invoicePayments.length > invoicePageSize ? (
            <Panel className="mt-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-600">
                  Hiển thị {invoiceStartIndex + 1}-{Math.min(invoiceStartIndex + invoicePageSize, invoicePayments.length)} trong {invoicePayments.length} hóa đơn
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    className="bg-white !text-ink ring-1 ring-black/10 hover:bg-smoke hover:!text-ink"
                    disabled={invoiceCurrentPage === 1}
                    onClick={() => setInvoicePage((page) => Math.max(1, page - 1))}
                  >
                    Trước
                  </Button>
                  <span className="min-w-20 text-center text-sm font-medium text-ink">Trang {invoiceCurrentPage}/{invoiceTotalPages}</span>
                  <Button
                    type="button"
                    className="bg-white !text-ink ring-1 ring-black/10 hover:bg-smoke hover:!text-ink"
                    disabled={invoiceCurrentPage === invoiceTotalPages}
                    onClick={() => setInvoicePage((page) => Math.min(invoiceTotalPages, page + 1))}
                  >
                    Sau
                  </Button>
                </div>
              </div>
            </Panel>
          ) : null}
        </>
      )}
    </AppShell>
  );
}

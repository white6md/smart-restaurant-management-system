import type { LucideIcon } from "lucide-react";

export function StatCard({ label, value, icon: Icon }: { label: string; value: string | number; icon: LucideIcon }) {
  return (
    <div className="surface group overflow-hidden p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-steel">{label}</p>
        <span className="grid h-10 w-10 place-items-center rounded-md bg-sage text-mint transition group-hover:bg-mint group-hover:text-white">
          <Icon size={18} />
        </span>
      </div>
      <p className="mt-4 text-3xl font-semibold text-ink">{value}</p>
    </div>
  );
}

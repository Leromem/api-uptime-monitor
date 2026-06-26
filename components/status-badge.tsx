import { AlertTriangle, CheckCircle2, Clock3 } from "lucide-react";
import type { MonitorStatus } from "@/lib/types";

const styles: Record<MonitorStatus, string> = {
  online: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  slow: "bg-amber-50 text-amber-700 ring-amber-200",
  down: "bg-rose-50 text-rose-700 ring-rose-200"
};

const icons = {
  online: CheckCircle2,
  slow: Clock3,
  down: AlertTriangle
};

export function StatusBadge({ status }: { status: MonitorStatus }) {
  const Icon = icons[status];
  const label = status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${styles[status]}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}

import type { LucideIcon } from "lucide-react";

export function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = "pine"
}: {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone?: "pine" | "sky" | "amber" | "coral";
}) {
  const tones = {
    pine: "bg-emerald-50 text-pine ring-emerald-100",
    sky: "bg-sky-50 text-sky ring-sky-100",
    amber: "bg-amber-50 text-amber ring-amber-100",
    coral: "bg-rose-50 text-coral ring-rose-100"
  };

  return (
    <div className="panel rounded-lg p-5 transition hover:-translate-y-0.5 hover:shadow-soft">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-semibold text-slate-500">{label}</p>
        <span className={`rounded-md p-2 ring-1 ${tones[tone]}`}>
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-4 text-3xl font-semibold tracking-normal text-ink">{value}</p>
      <p className="mt-1 text-sm font-medium text-slate-500">{detail}</p>
    </div>
  );
}

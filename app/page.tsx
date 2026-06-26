import Link from "next/link";
import { Activity, AlertTriangle, Clock3, TimerReset } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { getAppData } from "@/lib/data";
import { formatPercent, getDashboardStats, getLatestChecks } from "@/lib/stats";

export default async function DashboardPage() {
  const data = await getAppData();
  const stats = getDashboardStats(data.monitors, data.checks, data.incidents);

  return (
    <AppShell demoMode={data.demoMode}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-pine">Dashboard</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-normal text-ink">Website and API health</h1>
          </div>
          <Link
            href="/monitors/new"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-pine px-4 py-2.5 text-sm font-semibold text-white hover:bg-ink"
          >
            Add Monitor
          </Link>
        </div>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Active monitors" value={String(stats.total)} detail={`${stats.online} online, ${stats.slow} slow`} icon={Activity} />
          <StatCard label="Current downtime" value={String(stats.down)} detail={`${stats.openIncidents} open incidents`} icon={AlertTriangle} />
          <StatCard label="Average response" value={`${stats.averageResponseTime} ms`} detail="Across recent checks" icon={TimerReset} />
          <StatCard label="Recent uptime" value={formatPercent(stats.uptime)} detail="Based on stored checks" icon={Clock3} />
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="panel rounded-lg">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-lg font-semibold text-ink">Monitors</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {data.monitors.map((monitor) => {
                const latestChecks = getLatestChecks(data.checks, monitor.id, 1);
                const latestCheck = latestChecks[0];
                return (
                  <Link
                    href={`/monitors/${monitor.id}`}
                    key={monitor.id}
                    className="grid gap-4 px-5 py-4 hover:bg-mist/70 md:grid-cols-[1fr_auto_auto]"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-semibold text-ink">{monitor.name}</h3>
                        <StatusBadge status={monitor.status} />
                      </div>
                      <p className="mt-1 break-all text-sm text-slate-500">{monitor.url}</p>
                    </div>
                    <div className="text-sm text-slate-600">
                      <span className="block font-semibold text-ink">{latestCheck?.response_time_ms ?? "-"} ms</span>
                      Latest response
                    </div>
                    <div className="text-sm text-slate-600">
                      <span className="block font-semibold text-ink">{latestCheck?.status_code ?? "No code"}</span>
                      Status code
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="panel rounded-lg">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-lg font-semibold text-ink">Recent incidents</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {data.incidents.slice(0, 6).map((incident) => {
                const monitor = data.monitors.find((item) => item.id === incident.monitor_id);
                return (
                  <div key={incident.id} className="px-5 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-ink">{monitor?.name ?? "Unknown monitor"}</p>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold capitalize text-slate-600">
                        {incident.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">{incident.cause ?? "No cause recorded"}</p>
                    <p className="mt-2 text-xs font-medium text-slate-400">
                      {new Date(incident.started_at).toLocaleString()}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

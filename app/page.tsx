import Link from "next/link";
import { Activity, AlertTriangle, ArrowUpRight, Clock3, Globe2, TimerReset, Wifi } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { getAppData } from "@/lib/data";
import { formatPercent, getDashboardStats, getLatestChecks } from "@/lib/stats";

export default async function DashboardPage() {
  const data = await getAppData();
  const stats = getDashboardStats(data.monitors, data.checks, data.incidents);
  const downMonitors = data.monitors.filter((monitor) => monitor.status === "down");
  const healthyCount = stats.online + stats.slow;

  return (
    <AppShell demoMode={data.demoMode}>
      <div className="flex flex-col gap-6">
        <section className="surface-dark metric-grid overflow-hidden rounded-lg p-6 shadow-soft">
          <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sky-100">Live operations dashboard</p>
              <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-normal text-white sm:text-5xl">
                Clear uptime signals for every customer-facing endpoint.
              </h1>
              <div className="mt-5 flex flex-wrap gap-3 text-sm font-semibold">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1.5 text-white ring-1 ring-white/15">
                  <Wifi className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                  {healthyCount} responding
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1.5 text-white ring-1 ring-white/15">
                  <AlertTriangle className="h-4 w-4 text-amber-300" aria-hidden="true" />
                  {stats.openIncidents} open incidents
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1.5 text-white ring-1 ring-white/15">
                  <TimerReset className="h-4 w-4 text-sky-200" aria-hidden="true" />
                  {stats.averageResponseTime} ms average
                </span>
              </div>
            </div>
            <div className="rounded-lg border border-white/15 bg-white/10 p-4 backdrop-blur">
              <p className="text-sm font-semibold text-sky-100">Fleet uptime</p>
              <p className="mt-3 text-5xl font-semibold text-white">{formatPercent(stats.uptime)}</p>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-sky-300" style={{ width: `${Math.min(stats.uptime, 100)}%` }} />
              </div>
              <p className="mt-3 text-sm font-medium text-slate-200">Calculated from recent stored monitor checks.</p>
            </div>
          </div>
        </section>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-pine">Dashboard</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-normal text-ink">Current monitor health</h2>
          </div>
          <Link
            href="/monitors/new"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-pine px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-ink"
          >
            Add Monitor
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Active monitors" value={String(stats.total)} detail={`${stats.online} online, ${stats.slow} slow`} icon={Activity} tone="pine" />
          <StatCard label="Current downtime" value={String(stats.down)} detail={`${stats.openIncidents} open incidents`} icon={AlertTriangle} tone="coral" />
          <StatCard label="Average response" value={`${stats.averageResponseTime} ms`} detail="Across recent checks" icon={TimerReset} tone="sky" />
          <StatCard label="Recent uptime" value={formatPercent(stats.uptime)} detail="Based on stored checks" icon={Clock3} tone="amber" />
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="panel overflow-hidden rounded-lg">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold text-ink">Monitors</h2>
                <p className="mt-1 text-sm text-slate-500">Latest check, response time, and status code in one view.</p>
              </div>
              <Globe2 className="h-5 w-5 text-pine" aria-hidden="true" />
            </div>
            <div className="divide-y divide-slate-100">
              {data.monitors.map((monitor) => {
                const latestChecks = getLatestChecks(data.checks, monitor.id, 1);
                const latestCheck = latestChecks[0];
                const statusLine = {
                  online: "Responding normally",
                  slow: "Responding above threshold",
                  down: "Needs attention"
                }[monitor.status];
                return (
                  <Link
                    href={`/monitors/${monitor.id}`}
                    key={monitor.id}
                    className="grid gap-4 px-5 py-4 transition hover:bg-mist/70 md:grid-cols-[1fr_150px_120px_28px] md:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-semibold text-ink">{monitor.name}</h3>
                        <StatusBadge status={monitor.status} />
                      </div>
                      <p className="mt-1 break-all text-sm text-slate-500">{monitor.url}</p>
                      <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{statusLine}</p>
                    </div>
                    <div className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-600 ring-1 ring-slate-100">
                      <span className="block font-semibold text-ink">{latestCheck?.response_time_ms ?? "-"} ms</span>
                      Response
                    </div>
                    <div className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-600 ring-1 ring-slate-100">
                      <span className="block font-semibold text-ink">{latestCheck?.status_code ?? "No code"}</span>
                      HTTP
                    </div>
                    <ArrowUpRight className="hidden h-4 w-4 text-slate-400 md:block" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="panel overflow-hidden rounded-lg">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-lg font-semibold text-ink">Recent incidents</h2>
              <p className="mt-1 text-sm text-slate-500">
                {downMonitors.length ? `${downMonitors.length} monitor needs attention.` : "No active downtime in demo data."}
              </p>
            </div>
            <div className="divide-y divide-slate-100">
              {data.incidents.slice(0, 6).map((incident) => {
                const monitor = data.monitors.find((item) => item.id === incident.monitor_id);
                return (
                  <div key={incident.id} className="px-5 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-ink">{monitor?.name ?? "Unknown monitor"}</p>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                        incident.status === "open" ? "bg-rose-50 text-rose-700 ring-1 ring-rose-100" : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100"
                      }`}>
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

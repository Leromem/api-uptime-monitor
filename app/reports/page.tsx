import { AlertTriangle, BarChart3, Clock3, Download, TimerReset } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { WeeklyReportChart } from "@/components/charts";
import { StatCard } from "@/components/stat-card";
import { getAppData } from "@/lib/data";
import { formatDuration, formatPercent } from "@/lib/stats";

export default async function ReportsPage() {
  const data = await getAppData();
  const latest = data.reports[0];

  return (
    <AppShell demoMode={data.demoMode}>
      <div className="flex flex-col gap-6">
        <section className="surface-dark metric-grid rounded-lg p-6 shadow-soft">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sky-100">Weekly reports</p>
              <h1 className="mt-3 text-4xl font-semibold text-white">Uptime performance, ready to share.</h1>
              <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-slate-200">
                Track uptime, incidents, response speed, and downtime minutes from each generated weekly summary.
              </p>
            </div>
            <div className="rounded-lg border border-white/15 bg-white/10 p-4 text-white">
              <p className="text-sm font-semibold text-sky-100">Latest report</p>
              <p className="mt-2 text-4xl font-semibold">{latest ? formatPercent(latest.uptime_percentage) : "100%"}</p>
              <p className="mt-2 text-sm text-slate-200">
                {latest ? `${latest.downtime_incidents} incidents, ${formatDuration(latest.total_downtime_minutes)} downtime` : "No incidents"}
              </p>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Latest uptime" value={latest ? formatPercent(latest.uptime_percentage) : "100%"} detail="Most recent report" icon={BarChart3} tone="pine" />
          <StatCard label="Incidents" value={String(latest?.downtime_incidents ?? 0)} detail="In latest week" icon={AlertTriangle} tone="coral" />
          <StatCard label="Avg response" value={`${latest?.average_response_time_ms ?? 0} ms`} detail="In latest week" icon={TimerReset} tone="sky" />
          <StatCard label="Downtime" value={formatDuration(latest?.total_downtime_minutes ?? 0)} detail="In latest week" icon={Clock3} tone="amber" />
        </section>

        <section className="panel rounded-lg p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-ink">Uptime trend</h2>
              <p className="mt-1 text-sm text-slate-500">Weekly uptime comparison across generated reports.</p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-md bg-mist px-3 py-2 text-sm font-semibold text-pine">
              <Download className="h-4 w-4" aria-hidden="true" />
              Report archive
            </span>
          </div>
          <WeeklyReportChart reports={data.reports} />
        </section>

        <section className="panel rounded-lg">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-semibold text-ink">Report history</h2>
            <p className="mt-1 text-sm text-slate-500">Readable weekly metrics for owners, clients, or operations reviews.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-mist text-xs uppercase tracking-[0.14em] text-slate-500">
                <tr>
                  <th className="px-5 py-3">Week</th>
                  <th className="px-5 py-3">Uptime</th>
                  <th className="px-5 py-3">Incidents</th>
                  <th className="px-5 py-3">Average response</th>
                  <th className="px-5 py-3">Downtime</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.reports.map((report) => (
                  <tr key={report.id} className="hover:bg-mist/50">
                    <td className="px-5 py-3 text-slate-600">
                      {new Date(report.week_start).toLocaleDateString()} - {new Date(report.week_end).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3 font-semibold text-ink">{formatPercent(report.uptime_percentage)}</td>
                    <td className="px-5 py-3 text-slate-600">{report.downtime_incidents}</td>
                    <td className="px-5 py-3 text-slate-600">{report.average_response_time_ms} ms</td>
                    <td className="px-5 py-3 text-slate-600">{formatDuration(report.total_downtime_minutes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

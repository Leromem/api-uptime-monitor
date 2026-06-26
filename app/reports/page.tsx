import { AlertTriangle, BarChart3, Clock3, TimerReset } from "lucide-react";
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
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-pine">Weekly Reports</p>
          <h1 className="mt-2 text-3xl font-semibold text-ink">Uptime performance</h1>
        </div>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Latest uptime" value={latest ? formatPercent(latest.uptime_percentage) : "100%"} detail="Most recent report" icon={BarChart3} />
          <StatCard label="Incidents" value={String(latest?.downtime_incidents ?? 0)} detail="In latest week" icon={AlertTriangle} />
          <StatCard label="Avg response" value={`${latest?.average_response_time_ms ?? 0} ms`} detail="In latest week" icon={TimerReset} />
          <StatCard label="Downtime" value={formatDuration(latest?.total_downtime_minutes ?? 0)} detail="In latest week" icon={Clock3} />
        </section>

        <section className="panel rounded-lg p-5">
          <h2 className="text-lg font-semibold text-ink">Uptime trend</h2>
          <WeeklyReportChart reports={data.reports} />
        </section>

        <section className="panel rounded-lg">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-semibold text-ink">Report history</h2>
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
                  <tr key={report.id}>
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

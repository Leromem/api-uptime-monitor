import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, FileWarning, TimerReset } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { ResponseTimeChart } from "@/components/charts";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { getMonitorData } from "@/lib/data";
import { averageResponseTime, formatPercent, uptimePercentage } from "@/lib/stats";

export default async function MonitorDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getMonitorData(id);

  if (!data.monitor) notFound();

  const checks = data.checks;
  const incidents = data.incidents;

  return (
    <AppShell demoMode={data.demoMode}>
      <div className="flex flex-col gap-6">
        <Link href="/" className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-pine hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to dashboard
        </Link>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-semibold text-ink">{data.monitor.name}</h1>
              <StatusBadge status={data.monitor.status} />
            </div>
            <p className="mt-2 break-all text-sm text-slate-500">{data.monitor.url}</p>
          </div>
        </div>

        <section className="grid gap-4 md:grid-cols-3">
          <StatCard label="Uptime" value={formatPercent(uptimePercentage(checks))} detail="Recent stored checks" icon={CheckCircle2} />
          <StatCard label="Average response" value={`${averageResponseTime(checks)} ms`} detail="Across visible history" icon={TimerReset} />
          <StatCard label="Incidents" value={String(incidents.length)} detail={`${incidents.filter((incident) => incident.status === "open").length} open`} icon={FileWarning} />
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="panel rounded-lg p-5">
            <h2 className="text-lg font-semibold text-ink">Response time</h2>
            <ResponseTimeChart checks={checks} />
          </div>
          <div className="panel rounded-lg">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-lg font-semibold text-ink">Failure logs</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {checks.filter((check) => check.result === "down").length ? (
                checks
                  .filter((check) => check.result === "down")
                  .slice(0, 8)
                  .map((check) => (
                    <div key={check.id} className="px-5 py-4">
                      <p className="font-semibold text-ink">{check.error_message ?? "Request failed"}</p>
                      <p className="mt-1 text-sm text-slate-500">{new Date(check.checked_at).toLocaleString()}</p>
                    </div>
                  ))
              ) : (
                <p className="px-5 py-4 text-sm text-slate-500">No failures in the visible history.</p>
              )}
            </div>
          </div>
        </section>

        <section className="panel rounded-lg">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-semibold text-ink">Recent checks</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-mist text-xs uppercase tracking-[0.14em] text-slate-500">
                <tr>
                  <th className="px-5 py-3">Time</th>
                  <th className="px-5 py-3">Result</th>
                  <th className="px-5 py-3">Status code</th>
                  <th className="px-5 py-3">Response</th>
                  <th className="px-5 py-3">Error</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {checks.map((check) => (
                  <tr key={check.id}>
                    <td className="px-5 py-3 text-slate-600">{new Date(check.checked_at).toLocaleString()}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={check.result} />
                    </td>
                    <td className="px-5 py-3 text-slate-600">{check.status_code ?? "-"}</td>
                    <td className="px-5 py-3 text-slate-600">{check.response_time_ms ? `${check.response_time_ms} ms` : "-"}</td>
                    <td className="px-5 py-3 text-slate-600">{check.error_message ?? "-"}</td>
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

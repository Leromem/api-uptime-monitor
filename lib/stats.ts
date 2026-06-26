import type { Incident, Monitor, MonitorCheck, WeeklyReport } from "@/lib/types";

export function formatPercent(value: number) {
  return `${value.toFixed(value === 100 ? 0 : 2)}%`;
}

export function formatDuration(minutes: number) {
  if (minutes < 60) return `${Math.round(minutes)}m`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = Math.round(minutes % 60);
  return remainingMinutes ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
}

export function averageResponseTime(checks: MonitorCheck[]) {
  const measured = checks.filter((check) => typeof check.response_time_ms === "number");
  if (measured.length === 0) return 0;
  return Math.round(
    measured.reduce((total, check) => total + (check.response_time_ms ?? 0), 0) / measured.length
  );
}

export function uptimePercentage(checks: MonitorCheck[]) {
  if (checks.length === 0) return 100;
  const successful = checks.filter((check) => check.result !== "down").length;
  return Number(((successful / checks.length) * 100).toFixed(2));
}

export function getLatestChecks(checks: MonitorCheck[], monitorId: string, limit = 12) {
  return checks
    .filter((check) => check.monitor_id === monitorId)
    .sort((a, b) => Date.parse(b.checked_at) - Date.parse(a.checked_at))
    .slice(0, limit);
}

export function getDashboardStats(monitors: Monitor[], checks: MonitorCheck[], incidents: Incident[]) {
  const activeMonitors = monitors.filter((monitor) => monitor.enabled);
  const openIncidents = incidents.filter((incident) => incident.status === "open");
  return {
    total: activeMonitors.length,
    online: activeMonitors.filter((monitor) => monitor.status === "online").length,
    slow: activeMonitors.filter((monitor) => monitor.status === "slow").length,
    down: activeMonitors.filter((monitor) => monitor.status === "down").length,
    averageResponseTime: averageResponseTime(checks),
    uptime: uptimePercentage(checks),
    openIncidents: openIncidents.length
  };
}

export function reportFromChecks(
  checks: MonitorCheck[],
  incidents: Incident[],
  weekStart: string,
  weekEnd: string
): Pick<
  WeeklyReport,
  "week_start" | "week_end" | "uptime_percentage" | "downtime_incidents" | "average_response_time_ms" | "total_downtime_minutes"
> {
  const start = Date.parse(weekStart);
  const end = Date.parse(weekEnd);
  const weekChecks = checks.filter((check) => {
    const checkedAt = Date.parse(check.checked_at);
    return checkedAt >= start && checkedAt <= end;
  });
  const weekIncidents = incidents.filter((incident) => {
    const startedAt = Date.parse(incident.started_at);
    return startedAt >= start && startedAt <= end;
  });
  const totalDowntime = weekIncidents.reduce((total, incident) => {
    const resolvedAt = incident.resolved_at ? Date.parse(incident.resolved_at) : Date.now();
    return total + Math.max(0, (resolvedAt - Date.parse(incident.started_at)) / 60_000);
  }, 0);

  return {
    week_start: weekStart,
    week_end: weekEnd,
    uptime_percentage: uptimePercentage(weekChecks),
    downtime_incidents: weekIncidents.length,
    average_response_time_ms: averageResponseTime(weekChecks),
    total_downtime_minutes: Math.round(totalDowntime)
  };
}

import type { AppData, Incident, Monitor, MonitorCheck, Profile, WeeklyReport } from "@/lib/types";

const now = new Date("2026-06-27T09:00:00.000Z");

function minutesAgo(minutes: number) {
  return new Date(now.getTime() - minutes * 60_000).toISOString();
}

export const demoProfile: Profile = {
  id: "demo-user",
  email: "owner@northstar-cafe.test",
  company_name: "Northstar Cafe",
  alert_email: "ops@northstar-cafe.test",
  alerts_enabled: true
};

export const demoMonitors: Monitor[] = [
  {
    id: "mon-1",
    user_id: demoProfile.id,
    name: "Main Website",
    url: "https://northstar-cafe.example",
    type: "website",
    status: "online",
    slow_threshold_ms: 2000,
    expected_status_code: 200,
    enabled: true,
    created_at: minutesAgo(60 * 24 * 20)
  },
  {
    id: "mon-2",
    user_id: demoProfile.id,
    name: "Online Ordering API",
    url: "https://api.northstar-cafe.example/health",
    type: "api",
    status: "slow",
    slow_threshold_ms: 2000,
    expected_status_code: 200,
    enabled: true,
    created_at: minutesAgo(60 * 24 * 12)
  },
  {
    id: "mon-3",
    user_id: demoProfile.id,
    name: "Booking Portal",
    url: "https://bookings.northstar-cafe.example",
    type: "website",
    status: "down",
    slow_threshold_ms: 2000,
    expected_status_code: 200,
    enabled: true,
    created_at: minutesAgo(60 * 24 * 7)
  }
];

const responseSeries = [418, 455, 510, 620, 590, 720, 680, 810, 760, 690, 640, 600];
const slowSeries = [1320, 1460, 1510, 1730, 2150, 2380, 2520, 2310, 2210, 1980, 2090, 2240];

export const demoChecks: MonitorCheck[] = [
  ...responseSeries.map((responseTime, index) => ({
    id: `check-main-${index}`,
    monitor_id: "mon-1",
    checked_at: minutesAgo((responseSeries.length - index) * 10),
    status_code: 200,
    response_time_ms: responseTime,
    result: "online" as const,
    error_message: null
  })),
  ...slowSeries.map((responseTime, index) => ({
    id: `check-api-${index}`,
    monitor_id: "mon-2",
    checked_at: minutesAgo((slowSeries.length - index) * 10),
    status_code: 200,
    response_time_ms: responseTime,
    result: responseTime > 2000 ? ("slow" as const) : ("online" as const),
    error_message: null
  })),
  ...[0, 1, 2, 3, 4, 5].map((_, index) => ({
    id: `check-booking-${index}`,
    monitor_id: "mon-3",
    checked_at: minutesAgo((6 - index) * 10),
    status_code: index < 2 ? 200 : null,
    response_time_ms: index < 2 ? 780 + index * 40 : null,
    result: index < 2 ? ("online" as const) : ("down" as const),
    error_message: index < 2 ? null : "Connection timed out after 10 seconds"
  }))
];

export const demoIncidents: Incident[] = [
  {
    id: "incident-1",
    monitor_id: "mon-3",
    started_at: minutesAgo(40),
    resolved_at: null,
    status: "open",
    cause: "Connection timed out after 10 seconds",
    alert_sent_at: minutesAgo(30)
  },
  {
    id: "incident-2",
    monitor_id: "mon-2",
    started_at: minutesAgo(60 * 28),
    resolved_at: minutesAgo(60 * 27 + 30),
    status: "resolved",
    cause: "Unexpected 503 response",
    alert_sent_at: minutesAgo(60 * 28 - 10)
  }
];

export const demoReports: WeeklyReport[] = [
  {
    id: "report-1",
    user_id: demoProfile.id,
    week_start: "2026-06-15",
    week_end: "2026-06-21",
    uptime_percentage: 99.42,
    downtime_incidents: 2,
    average_response_time_ms: 812,
    total_downtime_minutes: 58,
    generated_at: "2026-06-22T00:15:00.000Z"
  },
  {
    id: "report-2",
    user_id: demoProfile.id,
    week_start: "2026-06-08",
    week_end: "2026-06-14",
    uptime_percentage: 99.88,
    downtime_incidents: 1,
    average_response_time_ms: 694,
    total_downtime_minutes: 12,
    generated_at: "2026-06-15T00:15:00.000Z"
  },
  {
    id: "report-3",
    user_id: demoProfile.id,
    week_start: "2026-06-01",
    week_end: "2026-06-07",
    uptime_percentage: 100,
    downtime_incidents: 0,
    average_response_time_ms: 641,
    total_downtime_minutes: 0,
    generated_at: "2026-06-08T00:15:00.000Z"
  }
];

export const demoData: AppData = {
  profile: demoProfile,
  monitors: demoMonitors,
  checks: demoChecks,
  incidents: demoIncidents,
  reports: demoReports,
  demoMode: true
};

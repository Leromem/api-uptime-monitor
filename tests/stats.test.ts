import { describe, expect, it } from "vitest";
import { averageResponseTime, reportFromChecks, uptimePercentage } from "@/lib/stats";
import type { Incident, MonitorCheck } from "@/lib/types";

const checks: MonitorCheck[] = [
  {
    id: "1",
    monitor_id: "monitor-1",
    checked_at: "2026-06-01T00:00:00.000Z",
    status_code: 200,
    response_time_ms: 100,
    result: "online",
    error_message: null
  },
  {
    id: "2",
    monitor_id: "monitor-1",
    checked_at: "2026-06-01T00:10:00.000Z",
    status_code: 200,
    response_time_ms: 300,
    result: "slow",
    error_message: null
  },
  {
    id: "3",
    monitor_id: "monitor-1",
    checked_at: "2026-06-01T00:20:00.000Z",
    status_code: null,
    response_time_ms: null,
    result: "down",
    error_message: "timeout"
  }
];

const incidents: Incident[] = [
  {
    id: "incident-1",
    monitor_id: "monitor-1",
    started_at: "2026-06-01T00:20:00.000Z",
    resolved_at: "2026-06-01T00:50:00.000Z",
    status: "resolved",
    cause: "timeout",
    alert_sent_at: "2026-06-01T00:30:00.000Z"
  }
];

describe("stats helpers", () => {
  it("calculates uptime without counting slow checks as downtime", () => {
    expect(uptimePercentage(checks)).toBe(66.67);
  });

  it("averages only checks with measured response times", () => {
    expect(averageResponseTime(checks)).toBe(200);
  });

  it("builds weekly report metrics from checks and incidents", () => {
    expect(reportFromChecks(checks, incidents, "2026-06-01T00:00:00.000Z", "2026-06-07T23:59:59.999Z")).toMatchObject({
      uptime_percentage: 66.67,
      downtime_incidents: 1,
      average_response_time_ms: 200,
      total_downtime_minutes: 30
    });
  });
});

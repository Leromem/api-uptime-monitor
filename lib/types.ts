export type MonitorStatus = "online" | "down" | "slow";
export type MonitorType = "website" | "api";
export type CheckResult = "online" | "down" | "slow";
export type IncidentStatus = "open" | "resolved";

export type Profile = {
  id: string;
  email: string;
  company_name: string | null;
  alert_email: string | null;
  alerts_enabled: boolean;
};

export type Monitor = {
  id: string;
  user_id: string;
  name: string;
  url: string;
  type: MonitorType;
  status: MonitorStatus;
  slow_threshold_ms: number;
  expected_status_code: number;
  enabled: boolean;
  created_at: string;
};

export type MonitorCheck = {
  id: string;
  monitor_id: string;
  checked_at: string;
  status_code: number | null;
  response_time_ms: number | null;
  result: CheckResult;
  error_message: string | null;
};

export type Incident = {
  id: string;
  monitor_id: string;
  started_at: string;
  resolved_at: string | null;
  status: IncidentStatus;
  cause: string | null;
  alert_sent_at: string | null;
  recovery_alert_sent_at?: string | null;
};

export type WeeklyReport = {
  id: string;
  user_id: string;
  week_start: string;
  week_end: string;
  uptime_percentage: number;
  downtime_incidents: number;
  average_response_time_ms: number;
  total_downtime_minutes: number;
  generated_at: string;
};

export type AppData = {
  profile: Profile | null;
  monitors: Monitor[];
  checks: MonitorCheck[];
  incidents: Incident[];
  reports: WeeklyReport[];
  demoMode: boolean;
};

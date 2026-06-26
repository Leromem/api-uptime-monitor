import { unstable_noStore as noStore } from "next/cache";
import { redirect } from "next/navigation";
import { demoData } from "@/lib/demo-data";
import { hasSupabaseEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { AppData } from "@/lib/types";

export async function getAppData(): Promise<AppData> {
  noStore();

  if (!hasSupabaseEnv()) {
    return demoData;
  }

  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [profile, monitors, reports] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("monitors").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase
      .from("weekly_reports")
      .select("*")
      .eq("user_id", user.id)
      .order("week_start", { ascending: false })
      .limit(12)
  ]);

  const monitorIds = monitors.data?.map((monitor) => monitor.id) ?? [];

  const [checks, incidents] = monitorIds.length
    ? await Promise.all([
        supabase
          .from("monitor_checks")
          .select("*")
          .in("monitor_id", monitorIds)
          .order("checked_at", { ascending: false })
          .limit(240),
        supabase
          .from("incidents")
          .select("*")
          .in("monitor_id", monitorIds)
          .order("started_at", { ascending: false })
          .limit(60)
      ])
    : [{ data: [] }, { data: [] }];

  return {
    profile: profile.data
      ? {
          id: profile.data.id,
          email: profile.data.email,
          company_name: profile.data.company_name,
          alert_email: profile.data.alert_email,
          alerts_enabled: profile.data.alerts_enabled
        }
      : {
          id: user.id,
          email: user.email ?? "unknown@example.com",
          company_name: null,
          alert_email: user.email ?? null,
          alerts_enabled: true
        },
    monitors: monitors.data ?? [],
    checks: checks.data ?? [],
    incidents: incidents.data ?? [],
    reports: reports.data ?? [],
    demoMode: false
  };
}

export async function getMonitorData(id: string) {
  const data = await getAppData();
  const monitor = data.monitors.find((item) => item.id === id);
  return {
    ...data,
    monitor,
    checks: data.checks.filter((check) => check.monitor_id === id),
    incidents: data.incidents.filter((incident) => incident.monitor_id === id)
  };
}

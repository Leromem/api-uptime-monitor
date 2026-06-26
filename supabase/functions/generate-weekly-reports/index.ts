import { createClient } from "https://esm.sh/@supabase/supabase-js@2.48.1";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
);

function previousWeek() {
  const today = new Date();
  const day = today.getUTCDay() || 7;
  const currentMonday = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - day + 1));
  const weekStart = new Date(currentMonday);
  weekStart.setUTCDate(currentMonday.getUTCDate() - 7);
  const weekEnd = new Date(currentMonday);
  weekEnd.setUTCDate(currentMonday.getUTCDate() - 1);
  return {
    start: weekStart.toISOString().slice(0, 10),
    end: weekEnd.toISOString().slice(0, 10),
    startIso: weekStart.toISOString(),
    endIso: new Date(weekEnd.getTime() + 86_399_999).toISOString()
  };
}

Deno.serve(async () => {
  const week = previousWeek();
  const { data: profiles, error: profileError } = await supabase.from("profiles").select("id");

  if (profileError) return new Response(profileError.message, { status: 500 });

  for (const profile of profiles ?? []) {
    const { data: monitors } = await supabase.from("monitors").select("id").eq("user_id", profile.id);
    const monitorIds = monitors?.map((monitor) => monitor.id) ?? [];
    if (!monitorIds.length) continue;

    const { data: checks } = await supabase
      .from("monitor_checks")
      .select("result,response_time_ms")
      .in("monitor_id", monitorIds)
      .gte("checked_at", week.startIso)
      .lte("checked_at", week.endIso);

    const { data: incidents } = await supabase
      .from("incidents")
      .select("started_at,resolved_at")
      .in("monitor_id", monitorIds)
      .gte("started_at", week.startIso)
      .lte("started_at", week.endIso);

    const totalChecks = checks?.length ?? 0;
    const upChecks = checks?.filter((check) => check.result !== "down").length ?? 0;
    const measured = checks?.filter((check) => typeof check.response_time_ms === "number") ?? [];
    const averageResponseTime = measured.length
      ? Math.round(measured.reduce((total, check) => total + Number(check.response_time_ms), 0) / measured.length)
      : 0;
    const downtimeMinutes = (incidents ?? []).reduce((total, incident) => {
      const resolvedAt = incident.resolved_at ? Date.parse(incident.resolved_at) : Date.now();
      return total + Math.max(0, (resolvedAt - Date.parse(incident.started_at)) / 60_000);
    }, 0);

    await supabase.from("weekly_reports").upsert(
      {
        user_id: profile.id,
        week_start: week.start,
        week_end: week.end,
        uptime_percentage: totalChecks ? Number(((upChecks / totalChecks) * 100).toFixed(2)) : 100,
        downtime_incidents: incidents?.length ?? 0,
        average_response_time_ms: averageResponseTime,
        total_downtime_minutes: Math.round(downtimeMinutes)
      },
      { onConflict: "user_id,week_start" }
    );
  }

  return Response.json({ generated: profiles?.length ?? 0, week_start: week.start, week_end: week.end });
});

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.48.1";
import { Resend } from "npm:resend@4.1.2";

type Monitor = {
  id: string;
  user_id: string;
  name: string;
  url: string;
  status: "online" | "down" | "slow";
  slow_threshold_ms: number;
  expected_status_code: number;
};

type Profile = {
  id: string;
  email: string;
  alert_email: string | null;
  alerts_enabled: boolean;
};

const supabase = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
);

const resendKey = Deno.env.get("RESEND_API_KEY");
const resend = resendKey ? new Resend(resendKey) : null;
const fromEmail = Deno.env.get("RESEND_FROM_EMAIL") ?? "Uptime Monitor <alerts@example.com>";

async function sendAlert(to: string, subject: string, html: string) {
  if (!resend) return;
  await resend.emails.send({ from: fromEmail, to, subject, html });
}

async function checkMonitor(monitor: Monitor) {
  const startedAt = performance.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const response = await fetch(monitor.url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal
    });
    const responseTime = Math.round(performance.now() - startedAt);
    const statusMatches = response.status === monitor.expected_status_code;
    const result = !statusMatches ? "down" : responseTime > monitor.slow_threshold_ms ? "slow" : "online";

    return {
      status_code: response.status,
      response_time_ms: responseTime,
      result,
      error_message: statusMatches ? null : `Expected ${monitor.expected_status_code}, received ${response.status}`
    };
  } catch (error) {
    return {
      status_code: null,
      response_time_ms: null,
      result: "down",
      error_message: error instanceof Error ? error.message : "Request failed"
    };
  } finally {
    clearTimeout(timeout);
  }
}

Deno.serve(async () => {
  const { data: monitors, error } = await supabase
    .from("monitors")
    .select("id,user_id,name,url,status,slow_threshold_ms,expected_status_code")
    .eq("enabled", true);

  if (error) return new Response(error.message, { status: 500 });

  for (const monitor of (monitors ?? []) as Monitor[]) {
    const result = await checkMonitor(monitor);

    await supabase.from("monitor_checks").insert({
      monitor_id: monitor.id,
      ...result
    });

    await supabase.from("monitors").update({ status: result.result }).eq("id", monitor.id);

    const { data: recentFailures } = await supabase
      .from("monitor_checks")
      .select("id")
      .eq("monitor_id", monitor.id)
      .eq("result", "down")
      .order("checked_at", { ascending: false })
      .limit(2);

    const { data: openIncident } = await supabase
      .from("incidents")
      .select("*")
      .eq("monitor_id", monitor.id)
      .eq("status", "open")
      .maybeSingle();

    const { data: profile } = await supabase
      .from("profiles")
      .select("id,email,alert_email,alerts_enabled")
      .eq("id", monitor.user_id)
      .maybeSingle<Profile>();

    const alertTo = profile?.alert_email ?? profile?.email;

    if (result.result === "down") {
      if (!openIncident) {
        await supabase.from("incidents").insert({
          monitor_id: monitor.id,
          cause: result.error_message,
          status: "open"
        });
      }

      if (recentFailures?.length === 2 && profile?.alerts_enabled && alertTo && !openIncident?.alert_sent_at) {
        await sendAlert(
          alertTo,
          `${monitor.name} is down`,
          `<p>${monitor.name} failed two consecutive uptime checks.</p><p>${result.error_message ?? "No error message recorded."}</p>`
        );

        await supabase
          .from("incidents")
          .update({ alert_sent_at: new Date().toISOString() })
          .eq("monitor_id", monitor.id)
          .eq("status", "open");
      }
    }

    if (result.result !== "down" && openIncident) {
      await supabase
        .from("incidents")
        .update({
          status: "resolved",
          resolved_at: new Date().toISOString()
        })
        .eq("id", openIncident.id);

      if (profile?.alerts_enabled && alertTo && !openIncident.recovery_alert_sent_at) {
        await sendAlert(alertTo, `${monitor.name} recovered`, `<p>${monitor.name} is responding again.</p>`);
        await supabase
          .from("incidents")
          .update({ recovery_alert_sent_at: new Date().toISOString() })
          .eq("id", openIncident.id);
      }
    }
  }

  return Response.json({ checked: monitors?.length ?? 0 });
});

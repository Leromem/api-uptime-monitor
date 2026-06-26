"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hasSupabaseEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function createMonitor(formData: FormData) {
  if (!hasSupabaseEnv()) redirect("/monitors/new?demo=1");

  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const name = getString(formData, "name");
  const url = getString(formData, "url");
  const type = getString(formData, "type") === "api" ? "api" : "website";
  const expectedStatusCode = Number(getString(formData, "expected_status_code") || 200);

  const parsedUrl = new URL(url);

  const { error } = await supabase.from("monitors").insert({
    user_id: user.id,
    name,
    url: parsedUrl.toString(),
    type,
    expected_status_code: expectedStatusCode,
    slow_threshold_ms: 2000,
    enabled: true,
    status: "online"
  });

  if (error) throw new Error(error.message);

  revalidatePath("/");
  redirect("/");
}

export async function updateSettings(formData: FormData) {
  if (!hasSupabaseEnv()) redirect("/settings?demo=1");

  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const companyName = getString(formData, "company_name");
  const alertEmail = getString(formData, "alert_email");

  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    email: user.email ?? alertEmail,
    company_name: companyName || null,
    alert_email: alertEmail || user.email,
    alerts_enabled: formData.get("alerts_enabled") === "on"
  });

  if (error) throw new Error(error.message);

  revalidatePath("/settings");
  redirect("/settings?saved=1");
}

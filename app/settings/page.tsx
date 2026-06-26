import { Save } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { updateSettings } from "@/lib/actions";
import { getAppData } from "@/lib/data";

export default async function SettingsPage({
  searchParams
}: {
  searchParams: Promise<{ saved?: string; demo?: string }>;
}) {
  const data = await getAppData();
  const params = await searchParams;
  const profile = data.profile;

  return (
    <AppShell demoMode={data.demoMode}>
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-pine">Settings</p>
          <h1 className="mt-2 text-3xl font-semibold text-ink">Account and alert preferences</h1>
        </div>
        {params.saved ? (
          <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            Settings saved.
          </div>
        ) : null}
        {params.demo ? (
          <div className="mb-4 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-medium text-sky-800">
            Connect Supabase credentials to save account settings.
          </div>
        ) : null}
        <form action={updateSettings} className="panel grid gap-5 rounded-lg p-6">
          <label className="grid gap-2">
            <span className="text-sm font-semibold text-slate-700">Company name</span>
            <input
              name="company_name"
              defaultValue={profile?.company_name ?? ""}
              className="rounded-md border border-slate-200 bg-white px-3 py-2.5 outline-none focus:border-pine focus:ring-2 focus:ring-pine/20"
            />
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-semibold text-slate-700">Alert email</span>
            <input
              name="alert_email"
              type="email"
              required
              defaultValue={profile?.alert_email ?? profile?.email ?? ""}
              className="rounded-md border border-slate-200 bg-white px-3 py-2.5 outline-none focus:border-pine focus:ring-2 focus:ring-pine/20"
            />
          </label>
          <label className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
            <input name="alerts_enabled" type="checkbox" defaultChecked={profile?.alerts_enabled ?? true} className="h-4 w-4 accent-pine" />
            <span className="text-sm font-semibold text-slate-700">Send downtime and recovery emails</span>
          </label>
          <button className="inline-flex items-center justify-center gap-2 rounded-md bg-pine px-4 py-2.5 text-sm font-semibold text-white hover:bg-ink">
            <Save className="h-4 w-4" aria-hidden="true" />
            Save settings
          </button>
        </form>
      </div>
    </AppShell>
  );
}

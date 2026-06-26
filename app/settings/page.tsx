import { BellRing, Mail, Save, ShieldCheck } from "lucide-react";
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
      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <aside className="surface-dark metric-grid rounded-lg p-6 shadow-soft">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sky-100">Settings</p>
          <h1 className="mt-3 text-4xl font-semibold text-white">Keep alerts pointed at the right inbox.</h1>
          <div className="mt-6 grid gap-3">
            <div className="flex items-center gap-3 rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold text-white">
              <Mail className="h-4 w-4 text-sky-200" aria-hidden="true" />
              Alert destination
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold text-white">
              <BellRing className="h-4 w-4 text-amber-200" aria-hidden="true" />
              Downtime and recovery emails
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-200" aria-hidden="true" />
              Supabase-backed account
            </div>
          </div>
        </aside>
        <div>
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
          <div>
            <h2 className="text-xl font-semibold text-ink">Alert preferences</h2>
            <p className="mt-1 text-sm text-slate-500">These settings control where downtime notices are sent.</p>
          </div>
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
      </div>
    </AppShell>
  );
}

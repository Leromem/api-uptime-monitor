import { BellRing, CheckCircle2, Clock3, PlusCircle } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { createMonitor } from "@/lib/actions";
import { getAppData } from "@/lib/data";

export default async function NewMonitorPage({
  searchParams
}: {
  searchParams: Promise<{ demo?: string }>;
}) {
  const data = await getAppData();
  const params = await searchParams;

  return (
    <AppShell demoMode={data.demoMode}>
      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <aside className="surface-dark metric-grid rounded-lg p-6 shadow-soft">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sky-100">Add monitor</p>
          <h1 className="mt-3 text-4xl font-semibold text-white">Start tracking a critical URL.</h1>
          <div className="mt-6 grid gap-3">
            {[
              { icon: Clock3, label: "Checked every 10 minutes" },
              { icon: BellRing, label: "Alerts after 2 failures" },
              { icon: CheckCircle2, label: "Slow above 2 seconds" }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-3 rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold text-white">
                  <Icon className="h-4 w-4 text-sky-200" aria-hidden="true" />
                  {item.label}
                </div>
              );
            })}
          </div>
        </aside>
        <div>
        {params.demo ? (
          <div className="mb-4 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-medium text-sky-800">
            Connect Supabase credentials to save real monitors. Demo mode keeps the sample data unchanged.
          </div>
        ) : null}
        <form action={createMonitor} className="panel grid gap-5 rounded-lg p-6">
          <div>
            <h2 className="text-xl font-semibold text-ink">Monitor details</h2>
            <p className="mt-1 text-sm text-slate-500">Use a public website URL or an API health endpoint.</p>
          </div>
          <label className="grid gap-2">
            <span className="text-sm font-semibold text-slate-700">Monitor name</span>
            <input
              name="name"
              required
              placeholder="Main Website"
              className="rounded-md border border-slate-200 bg-white px-3 py-2.5 outline-none focus:border-pine focus:ring-2 focus:ring-pine/20"
            />
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-semibold text-slate-700">URL</span>
            <input
              name="url"
              type="url"
              required
              placeholder="https://example.com/health"
              className="rounded-md border border-slate-200 bg-white px-3 py-2.5 outline-none focus:border-pine focus:ring-2 focus:ring-pine/20"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-slate-700">Type</span>
              <select
                name="type"
                className="rounded-md border border-slate-200 bg-white px-3 py-2.5 outline-none focus:border-pine focus:ring-2 focus:ring-pine/20"
              >
                <option value="website">Website</option>
                <option value="api">API</option>
              </select>
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-slate-700">Expected status code</span>
              <input
                name="expected_status_code"
                type="number"
                defaultValue={200}
                min={100}
                max={599}
                className="rounded-md border border-slate-200 bg-white px-3 py-2.5 outline-none focus:border-pine focus:ring-2 focus:ring-pine/20"
              />
            </label>
          </div>
          <button className="inline-flex items-center justify-center gap-2 rounded-md bg-pine px-4 py-2.5 text-sm font-semibold text-white hover:bg-ink">
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Create monitor
          </button>
        </form>
        </div>
      </div>
    </AppShell>
  );
}

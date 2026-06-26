import Link from "next/link";
import { Activity, BarChart3, Bell, Gauge, Plus, Settings } from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: Gauge },
  { href: "/monitors/new", label: "Add Monitor", icon: Plus },
  { href: "/reports", label: "Weekly Reports", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function AppShell({
  children,
  demoMode
}: {
  children: React.ReactNode;
  demoMode?: boolean;
}) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200/80 bg-white/90">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-pine text-white">
              <Activity className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-lg font-semibold text-ink">Uptime Monitor</span>
              <span className="block text-xs font-medium uppercase tracking-[0.18em] text-slate-500">Small business ops</span>
            </span>
          </Link>
          <nav className="flex flex-wrap gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-mist hover:text-ink"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      {demoMode ? (
        <div className="border-b border-sky-200 bg-sky-50">
          <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2 text-sm font-medium text-sky-800 sm:px-6 lg:px-8">
            <Bell className="h-4 w-4" aria-hidden="true" />
            Demo data is showing until Supabase environment variables are added.
          </div>
        </div>
      ) : null}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}

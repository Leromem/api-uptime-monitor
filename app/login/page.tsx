import Link from "next/link";
import { Activity } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { hasSupabaseEnv } from "@/lib/env";

export default function LoginPage() {
  const configured = hasSupabaseEnv();

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-pine text-white">
            <Activity className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold text-ink">Uptime Monitor</span>
        </Link>
        <div className="panel rounded-lg p-6">
          <h1 className="text-2xl font-semibold text-ink">Login or register</h1>
          <p className="mt-2 text-sm text-slate-500">Use email and password auth for your monitoring workspace.</p>
          {!configured ? (
            <div className="mt-4 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-medium text-sky-800">
              Supabase keys are not configured, so the app opens in demo mode from the dashboard.
            </div>
          ) : null}
          <AuthForm configured={configured} />
        </div>
      </div>
    </main>
  );
}

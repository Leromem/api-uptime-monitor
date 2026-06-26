"use client";

import Link from "next/link";
import { useState } from "react";
import { LogIn, UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";

export function AuthForm({ configured }: { configured: boolean }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!configured) return;

    setLoading(true);
    setMessage("");

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email"));
    const password = String(formData.get("password"));
    const supabase = createClient();

    const result =
      mode === "login"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({
            email,
            password,
            options: { emailRedirectTo: `${window.location.origin}/auth/callback` }
          });

    setLoading(false);

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    if (mode === "register") {
      setMessage("Check your inbox if email confirmation is enabled, then log in.");
      return;
    }

    window.location.href = "/";
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 grid gap-4">
      <div className="grid grid-cols-2 rounded-lg bg-mist p-1">
        <button
          type="button"
          onClick={() => setMode("login")}
          className={`rounded-md px-3 py-2 text-sm font-semibold ${mode === "login" ? "bg-white text-ink shadow-sm" : "text-slate-500"}`}
        >
          Login
        </button>
        <button
          type="button"
          onClick={() => setMode("register")}
          className={`rounded-md px-3 py-2 text-sm font-semibold ${mode === "register" ? "bg-white text-ink shadow-sm" : "text-slate-500"}`}
        >
          Register
        </button>
      </div>
      <label className="grid gap-2">
        <span className="text-sm font-semibold text-slate-700">Email</span>
        <input
          name="email"
          type="email"
          required
          disabled={!configured}
          className="rounded-md border border-slate-200 bg-white px-3 py-2.5 outline-none focus:border-pine focus:ring-2 focus:ring-pine/20 disabled:bg-slate-100"
        />
      </label>
      <label className="grid gap-2">
        <span className="text-sm font-semibold text-slate-700">Password</span>
        <input
          name="password"
          type="password"
          required
          minLength={8}
          disabled={!configured}
          className="rounded-md border border-slate-200 bg-white px-3 py-2.5 outline-none focus:border-pine focus:ring-2 focus:ring-pine/20 disabled:bg-slate-100"
        />
      </label>
      {message ? <p className="rounded-lg bg-slate-100 px-4 py-3 text-sm font-medium text-slate-700">{message}</p> : null}
      {configured ? (
        <button
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-pine px-4 py-2.5 text-sm font-semibold text-white hover:bg-ink disabled:cursor-not-allowed disabled:opacity-70"
        >
          {mode === "login" ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
          {loading ? "Working..." : mode === "login" ? "Login" : "Create account"}
        </button>
      ) : (
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-md bg-pine px-4 py-2.5 text-sm font-semibold text-white hover:bg-ink"
        >
          Open demo dashboard
        </Link>
      )}
    </form>
  );
}

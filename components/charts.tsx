"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { MonitorCheck, WeeklyReport } from "@/lib/types";

export function ResponseTimeChart({ checks }: { checks: MonitorCheck[] }) {
  const data = [...checks]
    .sort((a, b) => Date.parse(a.checked_at) - Date.parse(b.checked_at))
    .map((check) => ({
      time: new Date(check.checked_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      response: check.response_time_ms ?? 0
    }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 12, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="responseTime" x1="0" x2="0" y1="0" y2="1">
              <stop offset="5%" stopColor="#2d9cdb" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#2d9cdb" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#dbe5e1" />
          <XAxis dataKey="time" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} width={48} />
          <Tooltip formatter={(value) => [`${value} ms`, "Response"]} />
          <Area type="monotone" dataKey="response" stroke="#2d9cdb" fill="url(#responseTime)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WeeklyReportChart({ reports }: { reports: WeeklyReport[] }) {
  const data = [...reports].reverse().map((report) => ({
    week: new Date(report.week_start).toLocaleDateString([], { month: "short", day: "numeric" }),
    uptime: report.uptime_percentage,
    response: report.average_response_time_ms
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#dbe5e1" />
          <XAxis dataKey="week" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} width={48} domain={[95, 100]} />
          <Tooltip formatter={(value) => [`${value}%`, "Uptime"]} />
          <Bar dataKey="uptime" fill="#235347" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

"use client";

import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Check } from "@/lib/types";

export default function ResponseChart({ checks }: { checks: Check[] }) {
  // oldest → newest for the x-axis
  const data = [...checks]
    .reverse()
    .map((c) => ({
      t: new Date(c.checked_at).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      ms: c.ok ? c.response_ms : null,
      down: c.ok ? null : 0,
    }));

  if (data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-dim text-sm">
        No checks recorded yet.
      </div>
    );
  }

  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
          <defs>
            <linearGradient id="ms" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.5} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="t"
            tick={{ fill: "var(--dim)", fontSize: 11 }}
            interval="preserveStartEnd"
            minTickGap={40}
          />
          <YAxis
            tick={{ fill: "var(--dim)", fontSize: 11 }}
            width={44}
            unit="ms"
          />
          <Tooltip
            contentStyle={{
              background: "var(--surface-2)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              color: "var(--foreground)",
            }}
            labelStyle={{ color: "var(--dim)" }}
            formatter={(v) => [`${v} ms`, "Response"]}
          />
          <Area
            type="monotone"
            dataKey="ms"
            stroke="var(--accent)"
            strokeWidth={2}
            fill="url(#ms)"
            connectNulls
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

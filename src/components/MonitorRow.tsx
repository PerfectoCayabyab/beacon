"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import StatusPill from "./StatusPill";
import UptimeBars from "./UptimeBars";
import { statusFromChecks, uptimePercent } from "@/lib/monitor";
import type { MonitorSummary } from "@/lib/data";

export default function MonitorRow({ monitor }: { monitor: MonitorSummary }) {
  const router = useRouter();
  const [checking, setChecking] = useState(false);

  const status = monitor.openIncident
    ? "down"
    : statusFromChecks(monitor.recentChecks);
  const uptime = uptimePercent(monitor.recentChecks);
  const lastMs = monitor.recentChecks[0]?.response_ms;

  const checkNow = async () => {
    setChecking(true);
    await fetch(`/api/monitors/${monitor.id}/check`, { method: "POST" });
    setChecking(false);
    router.refresh();
  };

  return (
    <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <Link
            href={`/dashboard/monitors/${monitor.id}`}
            className="font-semibold hover:text-accent"
          >
            {monitor.name}
          </Link>
          <p className="text-sm text-dim font-mono truncate">{monitor.url}</p>
        </div>
        <StatusPill status={status} />
      </div>

      <UptimeBars checks={monitor.recentChecks} />

      <div className="flex items-center justify-between text-sm">
        <div className="flex gap-5 text-dim">
          <span>
            <span className="text-foreground font-semibold">{uptime}%</span> uptime
          </span>
          <span>
            {lastMs != null ? (
              <>
                <span className="text-foreground font-semibold">{lastMs}ms</span> last
              </>
            ) : (
              "no checks yet"
            )}
          </span>
        </div>
        <button
          onClick={checkNow}
          disabled={checking}
          className="inline-flex items-center gap-1.5 text-dim hover:text-accent disabled:opacity-50"
        >
          <RefreshCw size={14} className={checking ? "animate-spin" : ""} />
          {checking ? "Checking…" : "Check now"}
        </button>
      </div>
    </div>
  );
}

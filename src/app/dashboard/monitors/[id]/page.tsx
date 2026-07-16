import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getMonitorDetail } from "@/lib/data";
import { statusFromChecks, uptimePercent } from "@/lib/monitor";
import StatusPill from "@/components/StatusPill";
import ResponseChart from "@/components/ResponseChart";
import MonitorControls from "@/components/MonitorControls";

export const dynamic = "force-dynamic";

export default async function MonitorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const detail = await getMonitorDetail(supabase, id);
  if (!detail || detail.monitor.owner_id !== user.id) notFound();

  const { monitor, checks, incidents } = detail;
  const openIncident = incidents.find((i) => !i.resolved_at);
  const status = openIncident ? "down" : statusFromChecks(checks);
  const uptime = uptimePercent(checks);
  const avgMs =
    checks.filter((c) => c.ok && c.response_ms != null).length > 0
      ? Math.round(
          checks
            .filter((c) => c.ok && c.response_ms != null)
            .reduce((a, c) => a + (c.response_ms ?? 0), 0) /
            checks.filter((c) => c.ok && c.response_ms != null).length
        )
      : null;

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-dim hover:text-foreground text-sm"
      >
        <ArrowLeft size={16} /> All monitors
      </Link>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{monitor.name}</h1>
          <a
            href={monitor.url}
            target="_blank"
            rel="noreferrer"
            className="text-sm text-dim font-mono hover:text-accent"
          >
            {monitor.url}
          </a>
        </div>
        <StatusPill status={status} />
      </div>

      <MonitorControls monitor={monitor} />

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Uptime", value: `${uptime}%` },
          { label: "Avg response", value: avgMs != null ? `${avgMs} ms` : "—" },
          { label: "Checks", value: String(checks.length) },
        ].map((s) => (
          <div key={s.label} className="bg-surface border border-border rounded-2xl p-4">
            <p className="text-xs uppercase tracking-wide text-dim font-semibold">
              {s.label}
            </p>
            <p className="text-xl font-bold mt-1.5">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-surface border border-border rounded-2xl p-5">
        <h2 className="font-semibold mb-3">Response time</h2>
        <ResponseChart checks={checks} />
      </div>

      <div className="bg-surface border border-border rounded-2xl p-5">
        <h2 className="font-semibold mb-3">Incidents</h2>
        {incidents.length === 0 ? (
          <p className="text-dim text-sm">No incidents recorded. 🎉</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {incidents.map((inc) => (
              <li key={inc.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium">
                    {inc.last_error ?? "Down"}
                  </p>
                  <p className="text-xs text-dim">
                    {new Date(inc.started_at).toLocaleString()}
                    {inc.resolved_at
                      ? ` → ${new Date(inc.resolved_at).toLocaleString()}`
                      : " → ongoing"}
                  </p>
                </div>
                <span
                  className="text-xs font-semibold"
                  style={{ color: inc.resolved_at ? "var(--up)" : "var(--down)" }}
                >
                  {inc.resolved_at ? "Resolved" : "Ongoing"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

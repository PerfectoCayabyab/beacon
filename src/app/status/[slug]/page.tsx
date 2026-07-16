import { notFound } from "next/navigation";
import { Activity } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { statusFromChecks, uptimePercent } from "@/lib/monitor";
import { Check, Monitor } from "@/lib/types";
import StatusPill from "@/components/StatusPill";
import UptimeBars from "@/components/UptimeBars";

export const dynamic = "force-dynamic";

export default async function PublicStatusPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: page } = await supabase
    .from("status_pages")
    .select("owner_id, name")
    .eq("slug", slug)
    .maybeSingle();
  if (!page) notFound();

  const { data: monitors } = await supabase
    .from("monitors")
    .select("*")
    .eq("owner_id", page.owner_id)
    .eq("is_public", true)
    .order("created_at", { ascending: true });

  const list = (monitors as Monitor[]) ?? [];
  const ids = list.map((m) => m.id);

  let checksByMonitor: Record<string, Check[]> = {};
  if (ids.length > 0) {
    const { data: checks } = await supabase
      .from("checks")
      .select("*")
      .in("monitor_id", ids)
      .order("checked_at", { ascending: false })
      .limit(30 * ids.length);
    checksByMonitor = (checks as Check[] ?? []).reduce((acc, c) => {
      (acc[c.monitor_id] ??= []).push(c);
      return acc;
    }, {} as Record<string, Check[]>);
  }

  const statuses = list.map((m) =>
    statusFromChecks(checksByMonitor[m.id] ?? [])
  );
  const downCount = statuses.filter((s) => s === "down").length;
  const allUp = downCount === 0;

  return (
    <div className="min-h-screen">
      <div className="max-w-3xl mx-auto px-6 py-12">
        <div className="flex items-center gap-2 mb-8">
          <Activity className="text-accent" size={22} />
          <span className="font-bold text-lg">{page.name}</span>
        </div>

        <div
          className="rounded-2xl p-6 mb-8 border"
          style={{
            borderColor: allUp ? "rgba(52,211,153,0.3)" : "rgba(248,113,113,0.3)",
            background: allUp ? "rgba(52,211,153,0.08)" : "rgba(248,113,113,0.08)",
          }}
        >
          <h1
            className="text-xl font-bold"
            style={{ color: allUp ? "var(--up)" : "var(--down)" }}
          >
            {list.length === 0
              ? "No public monitors"
              : allUp
              ? "All systems operational"
              : `${downCount} system${downCount === 1 ? "" : "s"} down`}
          </h1>
          <p className="text-dim text-sm mt-1">
            Live status · updated {new Date().toLocaleString()}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {list.map((m, i) => {
            const checks = checksByMonitor[m.id] ?? [];
            return (
              <div
                key={m.id}
                className="bg-surface border border-border rounded-2xl p-5 flex flex-col gap-4"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="font-semibold">{m.name}</span>
                  <StatusPill status={statuses[i]} />
                </div>
                <UptimeBars checks={checks} />
                <p className="text-xs text-dim">
                  {uptimePercent(checks)}% uptime over last {Math.min(checks.length, 30)} checks
                </p>
              </div>
            );
          })}
        </div>

        <p className="text-center text-xs text-dim mt-10">
          Powered by Beacon
        </p>
      </div>
    </div>
  );
}

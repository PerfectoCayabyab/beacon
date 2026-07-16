import type { SupabaseClient } from "@supabase/supabase-js";
import { Check, Incident, Monitor } from "./types";

/** Ensure the signed-in user has a status page; returns its slug. */
export async function ensureStatusPage(
  supabase: SupabaseClient,
  userId: string
): Promise<string> {
  const { data: existing } = await supabase
    .from("status_pages")
    .select("slug")
    .eq("owner_id", userId)
    .maybeSingle();
  if (existing) return existing.slug;

  const slug = randomSlug();
  await supabase
    .from("status_pages")
    .insert({ owner_id: userId, slug, name: "My Status" });
  return slug;
}

function randomSlug(): string {
  const a = "abcdefghijkmnpqrstuvwxyz23456789";
  let s = "";
  for (let i = 0; i < 8; i++) s += a[Math.floor(Math.random() * a.length)];
  return s;
}

export type MonitorSummary = Monitor & {
  recentChecks: Pick<Check, "ok" | "response_ms" | "checked_at">[];
  lastCheckedAt: string | null;
  openIncident: boolean;
};

/** Monitors for a user plus their recent check history (for status + sparkline). */
export async function getMonitorSummaries(
  supabase: SupabaseClient,
  userId: string
): Promise<MonitorSummary[]> {
  const { data: monitors } = await supabase
    .from("monitors")
    .select("*")
    .eq("owner_id", userId)
    .order("created_at", { ascending: true });

  if (!monitors || monitors.length === 0) return [];

  const ids = monitors.map((m) => m.id);
  const { data: checks } = await supabase
    .from("checks")
    .select("monitor_id, ok, response_ms, checked_at")
    .in("monitor_id", ids)
    .order("checked_at", { ascending: false })
    .limit(50 * ids.length);

  const { data: incidents } = await supabase
    .from("incidents")
    .select("monitor_id")
    .in("monitor_id", ids)
    .is("resolved_at", null);

  const openSet = new Set((incidents ?? []).map((i) => i.monitor_id));

  return (monitors as Monitor[]).map((m) => {
    const mine = (checks ?? []).filter((c) => c.monitor_id === m.id).slice(0, 30);
    return {
      ...m,
      recentChecks: mine,
      lastCheckedAt: mine[0]?.checked_at ?? null,
      openIncident: openSet.has(m.id),
    };
  });
}

export async function getMonitorDetail(
  supabase: SupabaseClient,
  monitorId: string
): Promise<{ monitor: Monitor; checks: Check[]; incidents: Incident[] } | null> {
  const { data: monitor } = await supabase
    .from("monitors")
    .select("*")
    .eq("id", monitorId)
    .maybeSingle();
  if (!monitor) return null;

  const { data: checks } = await supabase
    .from("checks")
    .select("*")
    .eq("monitor_id", monitorId)
    .order("checked_at", { ascending: false })
    .limit(100);

  const { data: incidents } = await supabase
    .from("incidents")
    .select("*")
    .eq("monitor_id", monitorId)
    .order("started_at", { ascending: false })
    .limit(20);

  return {
    monitor: monitor as Monitor,
    checks: (checks as Check[]) ?? [],
    incidents: (incidents as Incident[]) ?? [],
  };
}

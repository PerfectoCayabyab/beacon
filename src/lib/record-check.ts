import type { SupabaseClient } from "@supabase/supabase-js";
import { nextIncidentAction, runCheck } from "./monitor";
import { CheckResult, Incident, Monitor } from "./types";

/**
 * Run a check for one monitor, persist the result, and advance its incident
 * state machine. Works with any Supabase client — the owner's session client
 * (RLS-scoped "check now") or the service-role client (cron across tenants).
 */
export async function recordCheck(
  supabase: SupabaseClient,
  monitor: Monitor
): Promise<CheckResult> {
  const result = await runCheck(monitor);

  await supabase.from("checks").insert({
    monitor_id: monitor.id,
    ok: result.ok,
    status_code: result.status_code,
    response_ms: result.response_ms,
    error: result.error,
  });

  const { data: open } = await supabase
    .from("incidents")
    .select("*")
    .eq("monitor_id", monitor.id)
    .is("resolved_at", null)
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const action = nextIncidentAction(result, (open as Incident | null) ?? null);

  if (action.type === "open") {
    await supabase
      .from("incidents")
      .insert({ monitor_id: monitor.id, last_error: action.last_error });
  } else if (action.type === "resolve") {
    await supabase
      .from("incidents")
      .update({ resolved_at: new Date().toISOString() })
      .eq("id", action.incidentId);
  } else if (action.type === "update") {
    await supabase
      .from("incidents")
      .update({ last_error: action.last_error })
      .eq("id", action.incidentId);
  }

  return result;
}

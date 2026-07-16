import { Check, CheckResult, Incident, Monitor, MonitorStatus } from "./types";

const TIMEOUT_MS = 10_000;

/**
 * Perform one HTTP check against a monitor's URL. Pure network I/O — returns a
 * structured result and never throws.
 */
export async function runCheck(monitor: Monitor): Promise<CheckResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const started = Date.now();

  try {
    const res = await fetch(monitor.url, {
      method: monitor.method,
      redirect: "manual",
      signal: controller.signal,
      headers: { "user-agent": "BeaconUptime/1.0 (+https://github.com/PerfectoCayabyab/beacon)" },
    });
    const response_ms = Date.now() - started;
    return {
      ok: evaluateOk(res.status, monitor.expected_status),
      status_code: res.status,
      response_ms,
      error: null,
    };
  } catch (err) {
    const response_ms = Date.now() - started;
    const aborted = err instanceof Error && err.name === "AbortError";
    return {
      ok: false,
      status_code: null,
      response_ms,
      error: aborted ? "Timed out after 10s" : errorMessage(err),
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * A check passes when the status matches the expected code. As a convenience,
 * an expected 200 also accepts any 2xx (many sites answer 204/206 etc.).
 */
export function evaluateOk(status: number, expected: number): boolean {
  if (expected === 200) return status >= 200 && status < 300;
  return status === expected;
}

function errorMessage(err: unknown): string {
  if (err instanceof Error) {
    // Node fetch wraps DNS/connection failures; surface the cause when present.
    const cause = (err as { cause?: { code?: string } }).cause;
    if (cause?.code) return cause.code;
    return err.message;
  }
  return "Request failed";
}

export type IncidentAction =
  | { type: "open"; last_error: string | null }
  | { type: "resolve"; incidentId: string }
  | { type: "update"; incidentId: string; last_error: string | null }
  | { type: "none" };

/**
 * Decide what should happen to a monitor's incident record given the latest
 * check and the currently-open incident (if any). Pure — the caller performs
 * the resulting DB write. This is the heart of the up/down state machine.
 */
export function nextIncidentAction(
  result: CheckResult,
  openIncident: Incident | null
): IncidentAction {
  if (!result.ok) {
    if (!openIncident) return { type: "open", last_error: result.error };
    return { type: "update", incidentId: openIncident.id, last_error: result.error };
  }
  if (openIncident) return { type: "resolve", incidentId: openIncident.id };
  return { type: "none" };
}

/** Uptime as a 0–100 percentage over a set of checks. */
export function uptimePercent(checks: Pick<Check, "ok">[]): number {
  if (checks.length === 0) return 100;
  const ok = checks.filter((c) => c.ok).length;
  return Math.round((ok / checks.length) * 1000) / 10;
}

/** Current status from the most recent check. */
export function statusFromChecks(checks: Pick<Check, "ok">[]): MonitorStatus {
  if (checks.length === 0) return "pending";
  return checks[0].ok ? "up" : "down";
}

/** Whether a monitor is due for a check given the last check time. */
export function isDue(
  monitor: Pick<Monitor, "interval_seconds">,
  lastCheckedAt: string | null,
  now: number
): boolean {
  if (!lastCheckedAt) return true;
  const elapsed = now - new Date(lastCheckedAt).getTime();
  return elapsed >= monitor.interval_seconds * 1000;
}

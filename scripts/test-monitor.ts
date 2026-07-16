/* Pure-logic unit tests for the monitoring core. Run: npx tsx scripts/test-monitor.ts */
import {
  evaluateOk,
  isDue,
  nextIncidentAction,
  statusFromChecks,
  uptimePercent,
} from "../src/lib/monitor";
import { CheckResult, Incident } from "../src/lib/types";

let passed = 0;
let failed = 0;
function assert(name: string, cond: boolean) {
  if (cond) {
    passed++;
  } else {
    failed++;
    console.error("  ✗ " + name);
  }
}

// evaluateOk
assert("200 expected accepts 200", evaluateOk(200, 200) === true);
assert("200 expected accepts 204", evaluateOk(204, 200) === true);
assert("200 expected rejects 500", evaluateOk(500, 200) === false);
assert("200 expected rejects 301", evaluateOk(301, 200) === false);
assert("exact 301 accepts 301", evaluateOk(301, 301) === true);
assert("exact 301 rejects 200", evaluateOk(200, 301) === false);

// incident state machine
const down: CheckResult = { ok: false, status_code: 500, response_ms: 12, error: "500" };
const up: CheckResult = { ok: true, status_code: 200, response_ms: 30, error: null };
const openIncident: Incident = {
  id: "inc1",
  monitor_id: "m1",
  started_at: "2026-01-01T00:00:00Z",
  resolved_at: null,
  last_error: "500",
};

assert("down + no incident → open", nextIncidentAction(down, null).type === "open");
assert("down + open incident → update", nextIncidentAction(down, openIncident).type === "update");
assert("up + open incident → resolve", nextIncidentAction(up, openIncident).type === "resolve");
assert("up + no incident → none", nextIncidentAction(up, null).type === "none");
const openAction = nextIncidentAction(down, null);
assert("open carries error", openAction.type === "open" && openAction.last_error === "500");

// uptime + status
assert("uptime empty is 100", uptimePercent([]) === 100);
assert(
  "uptime 3/4 is 75",
  uptimePercent([{ ok: true }, { ok: true }, { ok: true }, { ok: false }]) === 75
);
assert("status empty is pending", statusFromChecks([]) === "pending");
assert("status latest ok is up", statusFromChecks([{ ok: true }, { ok: false }]) === "up");
assert("status latest fail is down", statusFromChecks([{ ok: false }, { ok: true }]) === "down");

// scheduling
const now = new Date("2026-01-01T00:10:00Z").getTime();
assert("due when never checked", isDue({ interval_seconds: 300 }, null, now) === true);
assert(
  "due when interval elapsed",
  isDue({ interval_seconds: 300 }, "2026-01-01T00:04:00Z", now) === true
);
assert(
  "not due within interval",
  isDue({ interval_seconds: 300 }, "2026-01-01T00:08:00Z", now) === false
);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);

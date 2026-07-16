export type Monitor = {
  id: string;
  owner_id: string;
  name: string;
  url: string;
  method: "GET" | "HEAD" | "POST";
  expected_status: number;
  interval_seconds: number;
  active: boolean;
  is_public: boolean;
  created_at: string;
};

export type Check = {
  id: number;
  monitor_id: string;
  ok: boolean;
  status_code: number | null;
  response_ms: number | null;
  error: string | null;
  checked_at: string;
};

export type Incident = {
  id: string;
  monitor_id: string;
  started_at: string;
  resolved_at: string | null;
  last_error: string | null;
};

export type CheckResult = {
  ok: boolean;
  status_code: number | null;
  response_ms: number | null;
  error: string | null;
};

export type MonitorStatus = "up" | "down" | "pending";

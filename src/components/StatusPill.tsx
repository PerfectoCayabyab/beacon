import { MonitorStatus } from "@/lib/types";

const MAP: Record<MonitorStatus, { label: string; color: string; bg: string }> = {
  up: { label: "Operational", color: "var(--up)", bg: "rgba(52,211,153,0.12)" },
  down: { label: "Down", color: "var(--down)", bg: "rgba(248,113,113,0.12)" },
  pending: { label: "Pending", color: "var(--pending)", bg: "rgba(251,191,36,0.12)" },
};

export default function StatusPill({ status }: { status: MonitorStatus }) {
  const s = MAP[status];
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold"
      style={{ color: s.color, background: s.bg }}
    >
      <span
        className="h-2 w-2 rounded-full"
        style={{ background: s.color }}
      />
      {s.label}
    </span>
  );
}

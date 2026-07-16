type Bar = { ok: boolean; checked_at: string };

/**
 * A compact history strip: one bar per recent check, oldest → newest.
 */
export default function UptimeBars({
  checks,
  count = 30,
}: {
  checks: Bar[];
  count?: number;
}) {
  // checks come newest-first; show oldest → newest, left → right.
  const bars = [...checks].slice(0, count).reverse();
  const pad = Math.max(0, count - bars.length);

  return (
    <div className="flex items-end gap-[3px] h-8">
      {Array.from({ length: pad }).map((_, i) => (
        <div
          key={`pad-${i}`}
          className="flex-1 rounded-sm"
          style={{ background: "var(--surface-2)", height: "60%" }}
        />
      ))}
      {bars.map((b, i) => (
        <div
          key={i}
          title={new Date(b.checked_at).toLocaleString()}
          className="flex-1 rounded-sm"
          style={{
            background: b.ok ? "var(--up)" : "var(--down)",
            height: b.ok ? "100%" : "70%",
            minWidth: 3,
          }}
        />
      ))}
    </div>
  );
}

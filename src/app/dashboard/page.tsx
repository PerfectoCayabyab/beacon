import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getMonitorSummaries } from "@/lib/data";
import { statusFromChecks } from "@/lib/monitor";
import AddMonitor from "@/components/AddMonitor";
import MonitorRow from "@/components/MonitorRow";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const monitors = await getMonitorSummaries(supabase, user.id);

  const down = monitors.filter(
    (m) => m.openIncident || statusFromChecks(m.recentChecks) === "down"
  ).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Monitors</h1>
          <p className="text-dim text-sm mt-1">
            {monitors.length === 0
              ? "Add your first endpoint to start monitoring."
              : down > 0
              ? `${down} of ${monitors.length} down right now`
              : `All ${monitors.length} operational`}
          </p>
        </div>
        <AddMonitor />
      </div>

      {monitors.length === 0 ? (
        <div className="border border-dashed border-border rounded-2xl p-12 text-center text-dim">
          No monitors yet. Add a URL and hit “Check now” to see it live.
        </div>
      ) : (
        <div className="grid gap-4">
          {monitors.map((m) => (
            <MonitorRow key={m.id} monitor={m} />
          ))}
        </div>
      )}
    </div>
  );
}

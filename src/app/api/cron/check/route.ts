import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { recordCheck } from "@/lib/record-check";
import { isDue } from "@/lib/monitor";
import { Monitor } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Scheduled by Vercel Cron (see vercel.json). Runs across ALL tenants via the
// service-role client, so it's gated by a shared secret. Vercel sends
// `Authorization: Bearer <CRON_SECRET>` when the secret is configured.
async function handler(request: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = createAdminClient();

  const { data: monitors } = await supabase
    .from("monitors")
    .select("*")
    .eq("active", true);

  const now = Date.now();
  let checked = 0;

  for (const monitor of (monitors as Monitor[]) ?? []) {
    const { data: last } = await supabase
      .from("checks")
      .select("checked_at")
      .eq("monitor_id", monitor.id)
      .order("checked_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!isDue(monitor, last?.checked_at ?? null, now)) continue;

    await recordCheck(supabase, monitor);
    checked++;
  }

  return NextResponse.json({ checked, total: (monitors ?? []).length });
}

export const GET = handler;
export const POST = handler;

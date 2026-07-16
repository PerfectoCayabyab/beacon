import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ensureStatusPage } from "@/lib/data";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const name = String(body.name ?? "").trim();
  let url = String(body.url ?? "").trim();
  const method = ["GET", "HEAD", "POST"].includes(body.method) ? body.method : "GET";
  const expected = Number(body.expected_status) || 200;
  const interval = Math.max(60, Number(body.interval_seconds) || 300);

  if (!name) {
    return NextResponse.json({ error: "Name is required." }, { status: 400 });
  }
  if (!/^https?:\/\//i.test(url)) {
    url = "https://" + url;
  }
  try {
    void new URL(url);
  } catch {
    return NextResponse.json({ error: "Enter a valid URL." }, { status: 400 });
  }

  await ensureStatusPage(supabase, user.id);

  const { data, error } = await supabase
    .from("monitors")
    .insert({
      owner_id: user.id,
      name,
      url,
      method,
      expected_status: expected,
      interval_seconds: interval,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ monitor: data });
}

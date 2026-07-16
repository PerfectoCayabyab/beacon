import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { recordCheck } from "@/lib/record-check";
import { Monitor } from "@/lib/types";

// Run a check immediately for one of the caller's monitors (the "Check now"
// button). Uses the RLS-scoped session client, so it can only touch monitors
// the user owns.
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const { data: monitor } = await supabase
    .from("monitors")
    .select("*")
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!monitor) return NextResponse.json({ error: "Not found." }, { status: 404 });

  const result = await recordCheck(supabase, monitor as Monitor);
  return NextResponse.json({ result });
}

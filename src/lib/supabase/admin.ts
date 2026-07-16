import { createClient } from "@supabase/supabase-js";

/**
 * Service-role client for the cron job only. It bypasses RLS so the scheduled
 * checker can read every tenant's monitors and write results. NEVER import
 * this into client code — the key is server-only.
 */
export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set.");
  }
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

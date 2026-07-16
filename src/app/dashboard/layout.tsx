import Link from "next/link";
import { redirect } from "next/navigation";
import { Activity } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ensureStatusPage } from "@/lib/data";
import SignOutButton from "@/components/SignOutButton";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const slug = await ensureStatusPage(supabase, user.id);

  return (
    <div className="min-h-screen">
      <header className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold">
            <Activity className="text-accent" size={22} />
            Beacon
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link
              href={`/status/${slug}`}
              target="_blank"
              className="text-dim hover:text-accent"
            >
              Public status ↗
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}

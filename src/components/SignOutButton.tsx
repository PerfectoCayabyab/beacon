"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function SignOutButton() {
  const router = useRouter();
  const signOut = async () => {
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  };
  return (
    <button
      onClick={signOut}
      className="inline-flex items-center gap-1.5 text-dim hover:text-foreground"
      aria-label="Sign out"
    >
      <LogOut size={16} /> Sign out
    </button>
  );
}

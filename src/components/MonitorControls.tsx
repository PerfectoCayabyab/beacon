"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, Trash2 } from "lucide-react";
import { Monitor } from "@/lib/types";

export default function MonitorControls({ monitor }: { monitor: Monitor }) {
  const router = useRouter();
  const [checking, setChecking] = useState(false);
  const [isPublic, setIsPublic] = useState(monitor.is_public);

  const checkNow = async () => {
    setChecking(true);
    await fetch(`/api/monitors/${monitor.id}/check`, { method: "POST" });
    setChecking(false);
    router.refresh();
  };

  const togglePublic = async () => {
    const next = !isPublic;
    setIsPublic(next);
    await fetch(`/api/monitors/${monitor.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_public: next }),
    });
    router.refresh();
  };

  const remove = async () => {
    await fetch(`/api/monitors/${monitor.id}`, { method: "DELETE" });
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={checkNow}
        disabled={checking}
        className="inline-flex items-center gap-2 bg-accent text-[#04222e] font-bold rounded-lg px-3.5 py-2 text-sm disabled:opacity-50"
      >
        <RefreshCw size={15} className={checking ? "animate-spin" : ""} />
        {checking ? "Checking…" : "Check now"}
      </button>
      <label className="flex items-center gap-2 text-sm text-dim cursor-pointer">
        <input type="checkbox" checked={isPublic} onChange={togglePublic} />
        On status page
      </label>
      <button
        onClick={remove}
        className="ml-auto inline-flex items-center gap-1.5 text-dim hover:text-down text-sm"
      >
        <Trash2 size={15} /> Delete
      </button>
    </div>
  );
}

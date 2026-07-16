"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

export default function AddMonitor() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/monitors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, url }),
    });
    setBusy(false);
    if (!res.ok) {
      const { error } = await res.json().catch(() => ({ error: "Failed." }));
      setError(error);
      return;
    }
    setName("");
    setUrl("");
    setOpen(false);
    router.refresh();
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 bg-accent text-[#04222e] font-bold rounded-lg px-4 py-2.5"
      >
        <Plus size={18} /> Add monitor
      </button>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="bg-surface border border-border rounded-2xl p-5 flex flex-col gap-3"
    >
      <div className="grid sm:grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-dim">Name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Marketing site"
            className="bg-surface-2 border border-border rounded-lg px-3 py-2.5 outline-none focus:border-accent"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-dim">URL</span>
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
            placeholder="https://example.com"
            className="bg-surface-2 border border-border rounded-lg px-3 py-2.5 outline-none focus:border-accent font-mono text-sm"
          />
        </label>
      </div>
      {error ? <p className="text-sm text-down">{error}</p> : null}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={busy}
          className="bg-accent text-[#04222e] font-bold rounded-lg px-4 py-2 disabled:opacity-50"
        >
          {busy ? "Adding…" : "Add monitor"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="border border-border rounded-lg px-4 py-2 text-dim"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

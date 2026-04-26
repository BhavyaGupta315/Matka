"use client";

import { useState } from "react";

interface Props {
  code: string;
  defaultName: string;
  onJoin: (name: string) => Promise<string | null>;
  onCancel: () => void;
}

export default function JoinOverlay({ code, defaultName, onJoin, onCancel }: Props) {
  const [name, setName] = useState(defaultName);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Pick a name");
      return;
    }
    setBusy(true);
    setError(null);
    const err = await onJoin(trimmed);
    setBusy(false);
    if (err) setError(err);
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-5">
      <form onSubmit={submit} className="w-full max-w-md glass rounded-2xl p-6 space-y-4">
        <div className="text-center">
          <div className="text-muted text-xs tracking-[0.4em] uppercase mb-1">Joining Room</div>
          <div className="font-mono text-3xl text-gold tracking-[0.3em]">{code}</div>
        </div>
        <div>
          <label className="block text-xs text-muted uppercase tracking-widest mb-2">
            Your name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 15))}
            placeholder="e.g. Bhavya"
            className="w-full bg-black/40 border border-border rounded-lg px-3 py-2 text-cream focus:border-gold/60 focus:outline-none"
            autoFocus
          />
        </div>
        {error && <p className="text-danger text-sm">{error}</p>}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-3 rounded-xl border border-border text-muted hover:text-cream"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="flex-1 py-3 rounded-xl bg-gold text-black font-semibold disabled:opacity-50"
          >
            {busy ? "Joining…" : "Join"}
          </button>
        </div>
      </form>
    </main>
  );
}

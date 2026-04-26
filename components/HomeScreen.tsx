"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { usePlayer } from "@/hooks/usePlayer";

type Mode = "idle" | "create" | "join";

export default function HomeScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const { id, name, ready, saveName } = usePlayer();

  const [mode, setMode] = useState<Mode>("idle");
  const [nameInput, setNameInput] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [ante, setAnte] = useState(10);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    setNameInput(name);
    const fromUrl = params.get("room");
    if (fromUrl) {
      setMode("join");
      setCodeInput(fromUrl.toUpperCase().slice(0, 6));
    }
  }, [ready, name, params]);

  const handleCreate = async () => {
    if (!id) return;
    const cleanName = nameInput.trim();
    if (!cleanName) {
      setError("Pick a name");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      saveName(cleanName);
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cleanName, ante, playerId: id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not create room");
        return;
      }
      router.push(`/room/${data.room.code}`);
    } catch {
      setError("Network error");
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = async () => {
    if (!id) return;
    const cleanName = nameInput.trim();
    const code = codeInput.trim().toUpperCase();
    if (!cleanName) {
      setError("Pick a name");
      return;
    }
    if (code.length !== 6) {
      setError("Room code is 6 characters");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      saveName(cleanName);
      const res = await fetch(`/api/rooms/${code}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cleanName, playerId: id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not join");
        return;
      }
      router.push(`/room/${code}`);
    } catch {
      setError("Network error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-5 py-10">
      <header className="text-center mb-10 select-none">
        <div className="text-muted text-xs tracking-[0.4em] uppercase mb-3">♠ ♥ ♦ ♣</div>
        <h1 className="font-display text-7xl sm:text-8xl text-cream leading-none">
          MATKA
        </h1>
        <div className="font-display text-3xl sm:text-4xl text-gold mt-2">मटका</div>
        <p className="text-muted italic text-lg mt-3">Satta, between friends.</p>
      </header>

      <section className="w-full max-w-md glass rounded-2xl p-6">
        {mode === "idle" && (
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMode("create")}
              className="py-4 rounded-xl border border-gold/40 text-gold hover:bg-gold/10 transition font-display text-xl"
            >
              Create Room
            </button>
            <button
              type="button"
              onClick={() => setMode("join")}
              className="py-4 rounded-xl border border-border hover:border-cream/30 hover:bg-white/[0.03] transition font-display text-xl text-cream"
            >
              Join Room
            </button>
          </div>
        )}

        {mode !== "idle" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (busy) return;
              if (mode === "create") handleCreate();
              else handleJoin();
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs text-muted uppercase tracking-widest mb-2">
                Your name
              </label>
              <input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value.slice(0, 15))}
                placeholder="e.g. Bhavya"
                className="w-full bg-black/40 border border-border rounded-lg px-3 py-2 text-cream focus:border-gold/60 focus:outline-none"
                autoFocus
              />
            </div>

            {mode === "create" ? (
              <div>
                <label className="block text-xs text-muted uppercase tracking-widest mb-2">
                  Entry per player (₹)
                </label>
                <input
                  type="number"
                  min={1}
                  value={ante}
                  onChange={(e) => setAnte(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                  className="w-full bg-black/40 border border-border rounded-lg px-3 py-2 text-cream focus:border-gold/60 focus:outline-none"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs text-muted uppercase tracking-widest mb-2">
                  Room code
                </label>
                <input
                  value={codeInput}
                  onChange={(e) =>
                    setCodeInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))
                  }
                  placeholder="ABCD23"
                  className="w-full bg-black/40 border border-border rounded-lg px-3 py-2 text-cream font-mono tracking-[0.3em] uppercase focus:border-gold/60 focus:outline-none"
                />
              </div>
            )}

            {error && <p className="text-danger text-sm">{error}</p>}

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setMode("idle");
                  setError(null);
                }}
                className="flex-1 py-3 rounded-xl border border-border text-muted hover:text-cream"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={busy}
                className="flex-1 py-3 rounded-xl bg-gold text-black font-semibold hover:brightness-105 disabled:opacity-50"
              >
                {busy ? "Working…" : mode === "create" ? "Open Room" : "Join"}
              </button>
            </div>
          </form>
        )}
      </section>

      <footer className="mt-10 text-muted text-xs tracking-widest uppercase">
        No money. Just numbers.
      </footer>
    </main>
  );
}

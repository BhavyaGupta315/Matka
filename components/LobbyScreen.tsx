"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { callAction } from "@/hooks/useRoom";
import type { Room } from "@/lib/types";

const AVATAR_COLORS = [
  "#c9a84c",
  "#e74c3c",
  "#2ecc71",
  "#3498db",
  "#9b59b6",
  "#e67e22",
  "#16a085",
  "#f39c12",
];

interface Props {
  room: Room;
  playerId: string;
}

export default function LobbyScreen({ room, playerId }: Props) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isHost = room.hostId === playerId;
  const canStart = room.players.length >= 2;

  const inviteUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/?room=${room.code}`
      : `/?room=${room.code}`;

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const start = async () => {
    setBusy(true);
    setError(null);
    const res = await callAction(room.code, { kind: "start", playerId });
    setBusy(false);
    if (res.error) setError(res.error);
  };

  return (
    <main className="min-h-screen flex flex-col items-center px-5 py-10">
      <button
        onClick={() => router.push("/")}
        className="self-start text-muted hover:text-cream text-sm mb-6"
      >
        ← Leave
      </button>

      <div className="text-muted text-xs tracking-[0.4em] uppercase mb-2">Room Code</div>
      <div className="font-mono text-5xl sm:text-6xl text-gold tracking-[0.3em] mb-3">
        {room.code}
      </div>
      <button
        onClick={copyInvite}
        className="text-sm text-muted hover:text-cream border border-border rounded-full px-4 py-1.5"
      >
        {copied ? "Copied ✓" : "Copy invite link"}
      </button>

      <section className="w-full max-w-md mt-10 glass rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-2xl text-cream">
            Players <span className="text-muted text-base">({room.players.length}/8)</span>
          </h2>
          <div className="text-sm text-muted">
            Entry: <span className="text-gold">₹{room.ante}</span>
          </div>
        </div>

        <ul className="space-y-2">
          {room.players.map((p, idx) => {
            const color = AVATAR_COLORS[idx % AVATAR_COLORS.length];
            const isYou = p.id === playerId;
            const isThisHost = p.id === room.hostId;
            return (
              <li
                key={p.id}
                className="flex items-center gap-3 bg-black/30 border border-border rounded-lg p-3"
              >
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-black font-display text-lg"
                  style={{ background: color }}
                >
                  {p.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="text-cream">
                    {p.name}
                    {isYou && <span className="text-muted text-sm"> (you)</span>}
                  </div>
                </div>
                {isThisHost && (
                  <span className="text-xs uppercase tracking-widest text-gold border border-gold/50 rounded-full px-2 py-0.5">
                    Host
                  </span>
                )}
              </li>
            );
          })}
        </ul>

        <div className="mt-6">
          {isHost ? (
            <button
              onClick={start}
              disabled={!canStart || busy}
              className="w-full py-4 rounded-xl bg-gold text-black font-display text-xl disabled:opacity-40"
            >
              {busy ? "Starting…" : canStart ? "Start Game" : "Need at least 2 players"}
            </button>
          ) : (
            <div className="text-center text-muted italic animate-softPulse">
              Waiting for host to start…
            </div>
          )}
          {error && <p className="text-danger text-sm mt-3 text-center">{error}</p>}
        </div>
      </section>

      <p className="text-muted text-xs tracking-widest uppercase mt-8">
        Share the code with friends at the table
      </p>
    </main>
  );
}

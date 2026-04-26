"use client";

import type { Player } from "@/lib/types";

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
  players: Player[];
  currentTurn: number;
  selfId: string;
  hostId: string;
}

export default function PlayerStrip({ players, currentTurn, selfId, hostId }: Props) {
  return (
    <div className="w-full overflow-x-auto -mx-2 px-2">
      <div className="flex gap-2 min-w-max">
        {players.map((p, idx) => {
          const active = idx === currentTurn;
          const color = AVATAR_COLORS[idx % AVATAR_COLORS.length];
          return (
            <div
              key={p.id}
              className={`flex items-center gap-2 px-3 py-2 rounded-full border whitespace-nowrap ${
                active
                  ? "bg-gold/15 border-gold/70"
                  : "bg-black/30 border-border"
              }`}
            >
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-black font-display text-sm"
                style={{ background: color }}
              >
                {p.name.charAt(0).toUpperCase()}
              </div>
              <div className="text-sm">
                <span className={active ? "text-gold" : "text-cream"}>{p.name}</span>
                {p.id === selfId && <span className="text-muted"> (you)</span>}
                {p.id === hostId && (
                  <span className="ml-1 text-[10px] uppercase tracking-widest text-gold/80">★</span>
                )}
              </div>
              <div className={`text-xs font-mono ${p.balance < 0 ? "text-danger" : "text-muted"}`}>
                {p.balance >= 0 ? "+" : ""}
                {p.balance}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

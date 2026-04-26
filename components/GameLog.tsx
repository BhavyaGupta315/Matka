"use client";

import { useState } from "react";

interface Props {
  log: string[];
}

export default function GameLog({ log }: Props) {
  const [open, setOpen] = useState(false);
  const recent = [...log].reverse().slice(0, open ? 30 : 8);

  return (
    <div className="w-full">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full text-left text-xs uppercase tracking-widest text-muted hover:text-cream py-2 border-t border-border"
      >
        {open ? "▾ Log" : "▸ Log"}
      </button>
      {open && (
        <ul className="space-y-1 max-h-56 overflow-y-auto pb-3">
          {recent.map((line, i) => (
            <li
              key={i}
              className="text-sm text-muted"
              style={{ opacity: Math.max(0.35, 1 - i * 0.07) }}
            >
              {line}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

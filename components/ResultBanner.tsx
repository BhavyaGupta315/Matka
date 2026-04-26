"use client";

import type { TurnResult } from "@/lib/types";

interface Props {
  result: TurnResult;
}

export default function ResultBanner({ result }: Props) {
  if (result.type === "pass") {
    return (
      <div className="rounded-xl border border-border bg-black/50 px-5 py-3 text-center animate-slideUp">
        <span className="text-muted">{result.playerName} passed.</span>
      </div>
    );
  }

  const tone = result.won
    ? "bg-success/20 border-success/60 text-success"
    : "bg-danger/20 border-danger/60 text-danger";

  return (
    <div
      className={`rounded-xl border px-5 py-3 text-center font-display text-xl animate-slideUp ${tone}`}
    >
      {result.won
        ? `${result.playerName} won ₹${result.amount}`
        : `${result.playerName} lost ₹${result.amount}`}
    </div>
  );
}

"use client";

import type { Card as CardType } from "@/lib/types";
import { isRedSuit } from "@/lib/cards";

interface Props {
  card?: CardType | null;
  size?: "lg" | "md" | "sm";
  placeholder?: boolean;
  flipKey?: string;
  delayMs?: number;
}

export default function Card({
  card,
  size = "lg",
  placeholder = false,
  flipKey,
  delayMs = 0,
}: Props) {
  const dims =
    size === "lg"
      ? "w-[88px] h-[124px] sm:w-[110px] sm:h-[154px] text-3xl sm:text-4xl"
      : size === "md"
      ? "w-[72px] h-[100px] text-2xl"
      : "w-[56px] h-[80px] text-xl";

  if (placeholder || !card) {
    return (
      <div
        className={`${dims} card-slot rounded-xl flex items-center justify-center font-display`}
      >
        ?
      </div>
    );
  }

  const red = isRedSuit(card.suit);
  return (
    <div
      key={flipKey}
      className={`${dims} card-face rounded-xl relative animate-flipIn select-none`}
      style={{
        color: red ? "#b8202a" : "#111",
        animationDelay: delayMs ? `${delayMs}ms` : undefined,
        animationFillMode: "both",
      }}
    >
      <div className="absolute top-1.5 left-2 leading-none">
        <div className="font-display font-bold">{card.rank}</div>
        <div className="leading-none">{card.suit}</div>
      </div>
      <div className="absolute inset-0 flex items-center justify-center font-display">
        {card.suit}
      </div>
      <div className="absolute bottom-1.5 right-2 leading-none rotate-180">
        <div className="font-display font-bold">{card.rank}</div>
        <div className="leading-none">{card.suit}</div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";

interface Props {
  ante: number;
  pot: number;
  disabled?: boolean;
  onSmall: () => void;
  onMatka: () => void;
  onPass: () => void;
  onCustom: (amount: number) => void;
}

export default function BettingControls({
  ante,
  pot,
  disabled,
  onSmall,
  onMatka,
  onPass,
  onCustom,
}: Props) {
  const [custom, setCustom] = useState<string>("");
  const customNum = Math.max(0, Math.min(pot, Math.floor(Number(custom) || 0)));
  const customValid = customNum >= 1 && customNum <= pot;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customValid || disabled) return;
    onCustom(customNum);
    setCustom("");
  };

  const smallAmount = Math.min(ante, pot);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        <button
          onClick={onSmall}
          disabled={disabled || pot < 1}
          className="py-3 rounded-xl border border-gold/40 text-gold hover:bg-gold/10 disabled:opacity-40 font-display text-lg"
        >
          Small ₹{smallAmount}
        </button>
        <button
          onClick={onMatka}
          disabled={disabled || pot < 1}
          className="py-3 rounded-xl bg-danger/90 hover:bg-danger text-cream disabled:opacity-40 font-display text-lg"
        >
          MATKA ₹{pot}
        </button>
        <button
          onClick={onPass}
          disabled={disabled}
          className="py-3 rounded-xl border border-border text-muted hover:text-cream disabled:opacity-40 font-display text-lg"
        >
          Pass
        </button>
      </div>

      <form onSubmit={submit} className="flex gap-2">
        <input
          type="number"
          inputMode="numeric"
          min={1}
          max={pot}
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          placeholder={`Custom (1–${pot})`}
          disabled={disabled || pot < 1}
          className="flex-1 bg-black/40 border border-border rounded-lg px-3 py-2 text-cream focus:border-gold/60 focus:outline-none disabled:opacity-40"
        />
        <button
          type="submit"
          disabled={disabled || !customValid}
          className="px-5 rounded-lg bg-gold text-black font-semibold disabled:opacity-40"
        >
          Bet
        </button>
      </form>
    </div>
  );
}

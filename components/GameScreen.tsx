"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { callAction } from "@/hooks/useRoom";
import { needsRedeal, winningCount } from "@/lib/cards";
import type { Room } from "@/lib/types";
import Card from "./Card";
import PlayerStrip from "./PlayerStrip";
import BettingControls from "./BettingControls";
import ResultBanner from "./ResultBanner";
import GameLog from "./GameLog";

const RESULT_HOLD_MS = 3000;

interface Props {
  room: Room;
  playerId: string;
}

export default function GameScreen({ room, playerId }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const advanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const acting = room.players[room.currentTurn];
  const isMyTurn = acting?.id === playerId;
  const isHost = room.hostId === playerId;
  const dealt = room.dealtCards;
  const dealtNeedsRedeal = !!dealt && needsRedeal(dealt[0], dealt[1]);
  const winCount = dealt ? winningCount(dealt[0], dealt[1]) : 0;

  const [showResult, setShowResult] = useState(false);
  const resultTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasResult = !!room.lastResult;
  useEffect(() => {
    if (resultTimerRef.current) clearTimeout(resultTimerRef.current);
    if (room.awaitingResolve && hasResult) {
      setShowResult(false);
      resultTimerRef.current = setTimeout(() => setShowResult(true), 600);
    } else {
      setShowResult(false);
    }
    return () => {
      if (resultTimerRef.current) clearTimeout(resultTimerRef.current);
    };
  }, [room.awaitingResolve, room.updatedAt, hasResult]);

  const myIndex = room.players.findIndex((p) => p.id === playerId);
  useEffect(() => {
    if (!room.awaitingResolve) return;
    if (room.potEmpty) return;
    if (advanceRef.current) clearTimeout(advanceRef.current);
    const offset = isMyTurn ? 0 : 250 + Math.max(0, myIndex) * 120;
    advanceRef.current = setTimeout(() => {
      callAction(room.code, { kind: "next" });
    }, RESULT_HOLD_MS + offset);
    return () => {
      if (advanceRef.current) clearTimeout(advanceRef.current);
    };
  }, [room.awaitingResolve, room.potEmpty, room.updatedAt, isMyTurn, room.code, myIndex]);

  const submit = async (body: Record<string, unknown>) => {
    setBusy(true);
    setError(null);
    const res = await callAction(room.code, body);
    setBusy(false);
    if (res.error) setError(res.error);
  };

  const onSmall = () => submit({ kind: "bet", playerId, amount: room.ante });
  const onMatka = () => submit({ kind: "bet", playerId, amount: room.pot });
  const onCustom = (amount: number) => submit({ kind: "bet", playerId, amount });
  const onPass = () => submit({ kind: "pass", playerId });
  const onRedeal = () => submit({ kind: "redeal", playerId });
  const onNewRound = () => submit({ kind: "newRound", playerId, mode: "carry" });
  const onNewRoundReset = () => submit({ kind: "newRound", playerId, mode: "reset" });

  return (
    <main className="min-h-screen flex flex-col px-4 sm:px-6 py-5 max-w-3xl mx-auto w-full">
      <header className="flex items-center justify-between mb-4">
        <button
          onClick={() => router.push("/")}
          className="text-muted hover:text-cream text-sm"
        >
          ← Leave
        </button>
        <div className="flex items-center gap-3">
          <span className="font-display text-2xl text-cream">MATKA</span>
          <span className="font-mono text-muted text-sm tracking-[0.2em]">{room.code}</span>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-widest text-muted">Pot</div>
          <div className="font-display text-3xl text-gold leading-none">₹{room.pot}</div>
        </div>
      </header>

      <PlayerStrip
        players={room.players}
        currentTurn={room.currentTurn}
        selfId={playerId}
        hostId={room.hostId}
      />

      <section className="flex-1 flex flex-col items-center justify-center gap-6 py-8">
        {!room.potEmpty && dealt && (
          <>
            <div className="flex items-center justify-center gap-3 sm:gap-6">
              <Card card={dealt[0]} flipKey={`${room.updatedAt}-l`} delayMs={0} />
              <Card
                card={room.thirdCard}
                placeholder={!room.thirdCard}
                flipKey={room.thirdCard ? `${room.updatedAt}-3` : undefined}
                delayMs={room.thirdCard ? 250 : 0}
              />
              <Card card={dealt[1]} flipKey={`${room.updatedAt}-r`} delayMs={150} />
            </div>

            <div className="text-center">
              {dealtNeedsRedeal ? (
                <p className="text-muted italic">
                  These two are too close — re-deal or pass.
                </p>
              ) : (
                <p className="text-muted text-sm">
                  Need:{" "}
                  <span className="text-cream">
                    {dealt[0].rank}–{dealt[1].rank}
                  </span>{" "}
                  · {winCount} winning card{winCount === 1 ? "" : "s"}
                </p>
              )}
            </div>
          </>
        )}

        {room.potEmpty && (
          <div className="text-center space-y-4">
            <h2 className="font-display text-4xl text-gold">Pot Empty</h2>
            <p className="text-muted">The round has ended.</p>
            {isHost ? (
              <div className="flex flex-col gap-2 items-center">
                <button
                  onClick={onNewRound}
                  className="py-3 px-6 rounded-xl bg-gold text-black font-display text-lg"
                  disabled={busy}
                >
                  New round (keep balances)
                </button>
                <button
                  onClick={onNewRoundReset}
                  className="text-muted hover:text-cream text-sm underline-offset-4 hover:underline"
                  disabled={busy}
                >
                  Reset balances and re-ante
                </button>
              </div>
            ) : (
              <p className="text-muted italic animate-softPulse">
                Waiting for host to start a new round…
              </p>
            )}
          </div>
        )}

        {room.lastResult && room.awaitingResolve && showResult && (
          <ResultBanner result={room.lastResult} />
        )}
      </section>

      {!room.potEmpty && (
        <section className="space-y-3">
          {isMyTurn ? (
            room.awaitingResolve ? (
              <div className="text-center text-muted italic animate-softPulse">
                Resolving turn…
              </div>
            ) : dealtNeedsRedeal ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={onRedeal}
                  disabled={busy}
                  className="py-3 rounded-xl border border-gold/40 text-gold hover:bg-gold/10 font-display text-lg disabled:opacity-40"
                >
                  Re-deal
                </button>
                <button
                  onClick={onPass}
                  disabled={busy}
                  className="py-3 rounded-xl border border-border text-muted hover:text-cream font-display text-lg disabled:opacity-40"
                >
                  Pass
                </button>
              </div>
            ) : (
              <BettingControls
                ante={room.ante}
                pot={room.pot}
                disabled={busy}
                onSmall={onSmall}
                onMatka={onMatka}
                onPass={onPass}
                onCustom={onCustom}
              />
            )
          ) : (
            <div className="text-center text-muted italic animate-softPulse">
              Waiting for {acting?.name ?? "next player"}…
            </div>
          )}
          {error && <p className="text-danger text-sm text-center">{error}</p>}
        </section>
      )}

      <GameLog log={room.roundLog} />
    </main>
  );
}

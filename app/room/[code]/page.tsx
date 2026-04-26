"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { usePlayer } from "@/hooks/usePlayer";
import { useRoom } from "@/hooks/useRoom";
import LobbyScreen from "@/components/LobbyScreen";
import JoinOverlay from "@/components/JoinOverlay";
import GameScreen from "@/components/GameScreen";

export default function RoomPage() {
  const params = useParams<{ code: string }>();
  const code = (params?.code ?? "").toUpperCase();
  const router = useRouter();
  const { id, name, ready, saveName } = usePlayer();
  const { room, error, loading } = useRoom(code);
  const [joining, setJoining] = useState(false);

  const inRoom = !!(id && room?.players.find((p) => p.id === id));

  useEffect(() => {
    if (!ready || loading) return;
    if (error) return;
    if (room && id && !inRoom && !joining) {
      // user landed here without being in the room — show join overlay
    }
  }, [ready, loading, error, room, id, inRoom, joining]);

  if (!ready || loading) {
    return (
      <main className="min-h-screen flex items-center justify-center text-muted italic animate-softPulse">
        Loading the table…
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-5 text-center">
        <h2 className="font-display text-3xl text-cream mb-2">Room not found</h2>
        <p className="text-muted mb-6">That code didn’t lead anywhere.</p>
        <button
          onClick={() => router.push("/")}
          className="py-3 px-6 rounded-xl bg-gold text-black font-semibold"
        >
          Go home
        </button>
      </main>
    );
  }

  if (!room || !id) return null;

  if (!inRoom) {
    return (
      <JoinOverlay
        code={room.code}
        defaultName={name}
        onCancel={() => router.push("/")}
        onJoin={async (chosen) => {
          setJoining(true);
          saveName(chosen);
          try {
            const res = await fetch(`/api/rooms/${room.code}/join`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ name: chosen, playerId: id }),
            });
            const data = await res.json();
            if (!res.ok) {
              setJoining(false);
              return data.error ?? "Could not join";
            }
            return null;
          } catch {
            setJoining(false);
            return "Network error";
          }
        }}
      />
    );
  }

  if (room.state === "lobby") {
    return <LobbyScreen room={room} playerId={id} />;
  }

  return <GameScreen room={room} playerId={id} />;
}

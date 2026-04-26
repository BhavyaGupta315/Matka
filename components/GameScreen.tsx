"use client";

import type { Room } from "@/lib/types";

interface Props {
  room: Room;
  playerId: string;
}

export default function GameScreen({ room }: Props) {
  return (
    <main className="min-h-screen flex items-center justify-center text-muted italic">
      Game in progress in {room.code}…
    </main>
  );
}

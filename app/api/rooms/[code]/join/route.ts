import { NextResponse } from "next/server";
import { addPlayer } from "@/lib/game";
import { getRoom, setRoom } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: { code: string } }) {
  const room = getRoom(params.code);
  if (!room) return NextResponse.json({ error: "not found" }, { status: 404 });

  let body: { name?: string; playerId?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }

  const name = (body.name ?? "").trim();
  const playerId = (body.playerId ?? "").trim();
  if (!name || !playerId) {
    return NextResponse.json({ error: "name and playerId required" }, { status: 400 });
  }

  const existing = room.players.find((p) => p.id === playerId);
  if (existing) {
    return NextResponse.json({ room });
  }

  if (room.state !== "lobby") {
    return NextResponse.json({ error: "game already started" }, { status: 409 });
  }
  if (room.players.length >= 8) {
    return NextResponse.json({ error: "room full" }, { status: 409 });
  }

  const next = addPlayer(room, playerId, name);
  setRoom(next);
  return NextResponse.json({ room: next });
}

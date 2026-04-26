import { NextResponse } from "next/server";
import { createRoom, generateRoomCode } from "@/lib/game";
import { hasRoom, setRoom } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: { name?: string; ante?: number; playerId?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }

  const name = (body.name ?? "").trim();
  const ante = Math.max(1, Math.floor(Number(body.ante) || 10));
  const playerId = (body.playerId ?? "").trim();

  if (!name) return NextResponse.json({ error: "name required" }, { status: 400 });
  if (!playerId) return NextResponse.json({ error: "playerId required" }, { status: 400 });

  let code = generateRoomCode();
  let guard = 0;
  while (hasRoom(code) && guard < 25) {
    code = generateRoomCode();
    guard++;
  }

  const room = createRoom(code, playerId, name, ante);
  setRoom(room);
  return NextResponse.json({ room });
}

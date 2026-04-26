import { NextResponse } from "next/server";
import { createRoom, generateRoomCode } from "@/lib/game";
import { deleteStaleRooms, hasRoom, setRoom } from "@/lib/store";
import { cleanAnte, cleanId, cleanName } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }
  const b = (body ?? {}) as Record<string, unknown>;

  const name = cleanName(b.name);
  const playerId = cleanId(b.playerId);
  const ante = cleanAnte(b.ante);

  if (!name) return NextResponse.json({ error: "name required" }, { status: 400 });
  if (!playerId) return NextResponse.json({ error: "playerId required" }, { status: 400 });

  deleteStaleRooms();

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

import { NextResponse } from "next/server";
import { drawCard } from "@/lib/cards";
import { newRound, nextTurn, pass, placeBet, redeal, startGame } from "@/lib/game";
import { getRoom, setRoom } from "@/lib/store";
import { cleanAmount, cleanCode, cleanId } from "@/lib/validate";
import type { Room } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: { code: string } }) {
  const code = cleanCode(params.code);
  if (!code) return NextResponse.json({ error: "bad code" }, { status: 400 });
  const room = getRoom(code);
  if (!room) return NextResponse.json({ error: "not found" }, { status: 404 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }
  const action = (body ?? {}) as Record<string, unknown>;
  const kind = typeof action.kind === "string" ? action.kind : "";
  const playerId = cleanId(action.playerId);

  let updated: Room = room;
  switch (kind) {
    case "start":
      if (!playerId) return NextResponse.json({ error: "playerId required" }, { status: 400 });
      updated = startGame(room, playerId);
      break;
    case "redeal":
      if (!playerId) return NextResponse.json({ error: "playerId required" }, { status: 400 });
      updated = redeal(room, playerId);
      break;
    case "pass":
      if (!playerId) return NextResponse.json({ error: "playerId required" }, { status: 400 });
      updated = pass(room, playerId);
      break;
    case "bet": {
      if (!playerId) return NextResponse.json({ error: "playerId required" }, { status: 400 });
      const amount = cleanAmount(action.amount);
      if (amount === null) {
        return NextResponse.json({ error: "invalid amount" }, { status: 400 });
      }
      const third = drawCard();
      updated = placeBet(room, playerId, amount, third);
      break;
    }
    case "next":
      updated = nextTurn(room);
      break;
    case "newRound": {
      if (!playerId) return NextResponse.json({ error: "playerId required" }, { status: 400 });
      const mode = action.mode === "reset" ? "reset" : "carry";
      updated = newRound(room, playerId, mode);
      break;
    }
    default:
      return NextResponse.json({ error: "unknown action" }, { status: 400 });
  }

  setRoom(updated);
  return NextResponse.json({ room: updated });
}

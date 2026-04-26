import { NextResponse } from "next/server";
import { drawCard } from "@/lib/cards";
import { newRound, nextTurn, pass, placeBet, redeal, startGame } from "@/lib/game";
import { getRoom, setRoom } from "@/lib/store";
import type { Room } from "@/lib/types";

export const dynamic = "force-dynamic";

type Action =
  | { kind: "start"; playerId: string }
  | { kind: "redeal"; playerId: string }
  | { kind: "pass"; playerId: string }
  | { kind: "bet"; playerId: string; amount: number }
  | { kind: "next" }
  | { kind: "newRound"; playerId: string; mode?: "reset" | "carry" };

export async function POST(req: Request, { params }: { params: { code: string } }) {
  const room = getRoom(params.code);
  if (!room) return NextResponse.json({ error: "not found" }, { status: 404 });

  let action: Action;
  try {
    action = (await req.json()) as Action;
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }

  let updated: Room = room;
  switch (action.kind) {
    case "start":
      updated = startGame(room, action.playerId);
      break;
    case "redeal":
      updated = redeal(room, action.playerId);
      break;
    case "pass":
      updated = pass(room, action.playerId);
      break;
    case "bet": {
      const amount = Math.floor(Number(action.amount));
      if (!Number.isFinite(amount) || amount <= 0) {
        return NextResponse.json({ error: "invalid amount" }, { status: 400 });
      }
      const third = drawCard();
      updated = placeBet(room, action.playerId, amount, third);
      break;
    }
    case "next":
      updated = nextTurn(room);
      break;
    case "newRound":
      updated = newRound(room, action.playerId, action.mode ?? "carry");
      break;
    default:
      return NextResponse.json({ error: "unknown action" }, { status: 400 });
  }

  setRoom(updated);
  return NextResponse.json({ room: updated });
}

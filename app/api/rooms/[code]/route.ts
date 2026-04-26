import { NextResponse } from "next/server";
import { getRoom } from "@/lib/store";
import { cleanCode } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { code: string } }) {
  const code = cleanCode(params.code);
  if (!code) return NextResponse.json({ error: "bad code" }, { status: 400 });
  const room = getRoom(code);
  if (!room) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ room });
}

"use client";

import { useEffect, useRef, useState } from "react";
import type { Room } from "@/lib/types";

interface State {
  room: Room | null;
  error: string | null;
  loading: boolean;
}

const POLL_MS = 1500;

export function useRoom(code: string | null) {
  const [state, setState] = useState<State>({ room: null, error: null, loading: true });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelRef = useRef(false);

  useEffect(() => {
    cancelRef.current = false;
    if (!code) {
      setState({ room: null, error: null, loading: false });
      return;
    }
    setState((s) => ({ ...s, loading: true }));

    const tick = async () => {
      try {
        const res = await fetch(`/api/rooms/${encodeURIComponent(code)}`, { cache: "no-store" });
        if (cancelRef.current) return;
        if (res.status === 404) {
          setState({ room: null, error: "Room not found", loading: false });
          return;
        }
        const data = await res.json();
        if (cancelRef.current) return;
        setState({ room: data.room ?? null, error: null, loading: false });
      } catch (e) {
        if (cancelRef.current) return;
        setState((s) => ({ ...s, error: "Connection lost", loading: false }));
      } finally {
        if (!cancelRef.current) {
          timerRef.current = setTimeout(tick, POLL_MS);
        }
      }
    };

    tick();

    return () => {
      cancelRef.current = true;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [code]);

  return state;
}

export async function callAction(
  code: string,
  body: Record<string, unknown>,
): Promise<{ room?: Room; error?: string }> {
  try {
    const res = await fetch(`/api/rooms/${encodeURIComponent(code)}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) return { error: data.error ?? "Request failed" };
    return { room: data.room };
  } catch {
    return { error: "Network error" };
  }
}

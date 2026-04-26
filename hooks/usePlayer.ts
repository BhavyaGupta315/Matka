"use client";

import { useCallback, useEffect, useState } from "react";

const KEY_ID = "matka:playerId";
const KEY_NAME = "matka:playerName";

function makeId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const t = Date.now().toString(36);
  return `${t}${rand}`;
}

export function usePlayer() {
  const [id, setId] = useState<string | null>(null);
  const [name, setName] = useState<string>("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let stored = sessionStorage.getItem(KEY_ID);
    if (!stored) {
      stored = makeId();
      sessionStorage.setItem(KEY_ID, stored);
    }
    setId(stored);
    setName(sessionStorage.getItem(KEY_NAME) ?? "");
    setReady(true);
  }, []);

  const saveName = useCallback((next: string) => {
    const trimmed = next.trim().slice(0, 15);
    sessionStorage.setItem(KEY_NAME, trimmed);
    setName(trimmed);
  }, []);

  return { id, name, ready, saveName };
}

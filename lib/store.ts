import type { Room } from "./types";

type Store = {
  rooms: Map<string, Room>;
};

const globalAny = globalThis as unknown as { __matkaStore?: Store };

function getStore(): Store {
  if (!globalAny.__matkaStore) {
    globalAny.__matkaStore = { rooms: new Map() };
  }
  return globalAny.__matkaStore;
}

export function getRoom(code: string): Room | undefined {
  return getStore().rooms.get(code.toUpperCase());
}

export function setRoom(room: Room): void {
  getStore().rooms.set(room.code.toUpperCase(), room);
}

export function hasRoom(code: string): boolean {
  return getStore().rooms.has(code.toUpperCase());
}

export function deleteStaleRooms(maxAgeMs = 1000 * 60 * 60 * 6): void {
  const now = Date.now();
  const store = getStore();
  for (const [code, room] of store.rooms) {
    if (now - room.updatedAt > maxAgeMs) store.rooms.delete(code);
  }
}

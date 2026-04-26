import type { Card, Player, Room, TurnResult } from "./types";
import { dealTwoSorted, isWin, needsRedeal } from "./cards";

const ROOM_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateRoomCode(): string {
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += ROOM_CODE_ALPHABET[Math.floor(Math.random() * ROOM_CODE_ALPHABET.length)];
  }
  return out;
}

export function createRoom(code: string, hostId: string, hostName: string, ante: number): Room {
  const host: Player = { id: hostId, name: hostName.slice(0, 15), balance: 0 };
  return {
    code,
    state: "lobby",
    ante: Math.max(1, Math.floor(ante)),
    pot: 0,
    hostId,
    currentTurn: 0,
    players: [host],
    dealtCards: null,
    thirdCard: null,
    lastResult: null,
    roundLog: [`${host.name} opened the room`],
    awaitingResolve: false,
    potEmpty: false,
    updatedAt: Date.now(),
  };
}

export function addPlayer(room: Room, id: string, name: string): Room {
  if (room.state !== "lobby") return room;
  if (room.players.find((p) => p.id === id)) return room;
  if (room.players.length >= 8) return room;
  const trimmed = name.trim().slice(0, 15) || "Player";
  const newPlayer: Player = { id, name: trimmed, balance: 0 };
  return {
    ...room,
    players: [...room.players, newPlayer],
    roundLog: [...room.roundLog, `${trimmed} joined`].slice(-50),
    updatedAt: Date.now(),
  };
}

export function startGame(room: Room, byId: string): Room {
  if (room.hostId !== byId) return room;
  if (room.state !== "lobby") return room;
  if (room.players.length < 2) return room;

  const ante = room.ante;
  const players = room.players.map((p) => ({ ...p, balance: p.balance - ante }));
  const pot = ante * players.length;
  const [c1, c2] = dealValidPair();

  return {
    ...room,
    state: "playing",
    pot,
    players,
    currentTurn: 0,
    dealtCards: [c1, c2],
    thirdCard: null,
    lastResult: null,
    awaitingResolve: false,
    potEmpty: false,
    roundLog: [...room.roundLog, `Round started — pot ₹${pot}`].slice(-50),
    updatedAt: Date.now(),
  };
}

function dealValidPair(): [Card, Card] {
  let pair = dealTwoSorted();
  let guard = 0;
  while (needsRedeal(pair[0], pair[1]) && guard < 50) {
    pair = dealTwoSorted();
    guard++;
  }
  return pair;
}

export function redeal(room: Room, byId: string): Room {
  if (room.state !== "playing" || !room.dealtCards) return room;
  const acting = room.players[room.currentTurn];
  if (!acting || acting.id !== byId) return room;
  if (!needsRedeal(room.dealtCards[0], room.dealtCards[1])) return room;
  const [c1, c2] = dealValidPair();
  return {
    ...room,
    dealtCards: [c1, c2],
    thirdCard: null,
    lastResult: null,
    awaitingResolve: false,
    roundLog: [...room.roundLog, `${acting.name} re-dealt`].slice(-50),
    updatedAt: Date.now(),
  };
}

export function pass(room: Room, byId: string): Room {
  if (room.state !== "playing") return room;
  const acting = room.players[room.currentTurn];
  if (!acting || acting.id !== byId) return room;
  if (room.awaitingResolve) return room;

  const result: TurnResult = { won: false, amount: 0, playerName: acting.name, type: "pass" };
  return advanceAfter(
    {
      ...room,
      lastResult: result,
      awaitingResolve: true,
      thirdCard: null,
      roundLog: [...room.roundLog, `${acting.name} passed`].slice(-50),
      updatedAt: Date.now(),
    },
    false,
  );
}

export function placeBet(
  room: Room,
  byId: string,
  amount: number,
  thirdCard: Card,
): Room {
  if (room.state !== "playing" || !room.dealtCards) return room;
  if (room.awaitingResolve) return room;
  if (room.potEmpty || room.pot <= 0) return room;
  const acting = room.players[room.currentTurn];
  if (!acting || acting.id !== byId) return room;

  const cleanAmount = Math.max(1, Math.min(Math.floor(amount), room.pot));
  const [low, high] = room.dealtCards;
  const won = isWin(low, high, thirdCard);

  const players = room.players.map((p) =>
    p.id === acting.id ? { ...p, balance: p.balance + (won ? cleanAmount : -cleanAmount) } : p,
  );
  const pot = won ? room.pot - cleanAmount : room.pot + cleanAmount;
  const result: TurnResult = {
    won,
    amount: cleanAmount,
    playerName: acting.name,
    type: "bet",
  };
  const logEntry = won
    ? `${acting.name} bet ₹${cleanAmount} and won (${thirdCard.rank}${thirdCard.suit})`
    : `${acting.name} bet ₹${cleanAmount} and lost (${thirdCard.rank}${thirdCard.suit})`;

  return advanceAfter(
    {
      ...room,
      players,
      pot,
      thirdCard,
      lastResult: result,
      awaitingResolve: true,
      roundLog: [...room.roundLog, logEntry].slice(-50),
      updatedAt: Date.now(),
    },
    pot <= 0,
  );
}

function advanceAfter(room: Room, potEmpty: boolean): Room {
  return { ...room, potEmpty };
}

export function nextTurn(room: Room): Room {
  if (room.state !== "playing") return room;
  if (!room.awaitingResolve) return room;
  if (room.potEmpty || room.pot <= 0) {
    return {
      ...room,
      awaitingResolve: false,
      dealtCards: null,
      thirdCard: null,
      lastResult: null,
      potEmpty: true,
      roundLog: [...room.roundLog, "Pot is empty — host can start a new round"].slice(-50),
      updatedAt: Date.now(),
    };
  }
  const next = (room.currentTurn + 1) % room.players.length;
  const [c1, c2] = dealValidPair();
  return {
    ...room,
    currentTurn: next,
    dealtCards: [c1, c2],
    thirdCard: null,
    lastResult: null,
    awaitingResolve: false,
    updatedAt: Date.now(),
  };
}

export function newRound(
  room: Room,
  byId: string,
  mode: "reset" | "carry" = "carry",
): Room {
  if (room.hostId !== byId) return room;
  if (room.state !== "playing") return room;

  const ante = room.ante;
  const players = room.players.map((p) => ({
    ...p,
    balance: (mode === "reset" ? 0 : p.balance) - ante,
  }));
  const pot = ante * players.length;
  const [c1, c2] = dealValidPair();
  return {
    ...room,
    pot,
    players,
    currentTurn: 0,
    dealtCards: [c1, c2],
    thirdCard: null,
    lastResult: null,
    awaitingResolve: false,
    potEmpty: false,
    roundLog: [...room.roundLog, `New round — pot ₹${pot}`].slice(-50),
    updatedAt: Date.now(),
  };
}

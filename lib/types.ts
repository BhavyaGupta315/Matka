export type Rank =
  | "A"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "10"
  | "J"
  | "Q"
  | "K";

export type Suit = "♠" | "♥" | "♦" | "♣";

export interface Card {
  rank: Rank;
  suit: Suit;
  value: number;
}

export interface Player {
  id: string;
  name: string;
  balance: number;
}

export type RoomState = "lobby" | "playing";

export interface TurnResult {
  won: boolean;
  amount: number;
  playerName: string;
  type: "bet" | "pass";
}

export interface Room {
  code: string;
  state: RoomState;
  ante: number;
  pot: number;
  hostId: string;
  currentTurn: number;
  players: Player[];
  dealtCards: [Card, Card] | null;
  thirdCard: Card | null;
  lastResult: TurnResult | null;
  roundLog: string[];
  awaitingResolve: boolean;
  potEmpty: boolean;
  updatedAt: number;
}

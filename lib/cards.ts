import type { Card, Rank, Suit } from "./types";

export const RANKS: Rank[] = [
  "A",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
];

export const SUITS: Suit[] = ["♠", "♥", "♦", "♣"];

export const RANK_VALUES: Record<Rank, number> = {
  A: 1,
  "2": 2,
  "3": 3,
  "4": 4,
  "5": 5,
  "6": 6,
  "7": 7,
  "8": 8,
  "9": 9,
  "10": 10,
  J: 11,
  Q: 12,
  K: 13,
};

export function buildDeck(): Card[] {
  const deck: Card[] = [];
  for (const r of RANKS) {
    for (const s of SUITS) {
      deck.push({ rank: r, suit: s, value: RANK_VALUES[r] });
    }
  }
  return deck;
}

export function drawCard(): Card {
  const r = RANKS[Math.floor(Math.random() * RANKS.length)];
  const s = SUITS[Math.floor(Math.random() * SUITS.length)];
  return { rank: r, suit: s, value: RANK_VALUES[r] };
}

export function dealTwoSorted(): [Card, Card] {
  const a = drawCard();
  const b = drawCard();
  return a.value <= b.value ? [a, b] : [b, a];
}

export function needsRedeal(c1: Card, c2: Card): boolean {
  return Math.abs(c1.value - c2.value) <= 1;
}

export function isWin(low: Card, high: Card, third: Card): boolean {
  return third.value > low.value && third.value < high.value;
}

export function winningCount(low: Card, high: Card): number {
  return Math.max(0, high.value - low.value - 1);
}

export function isRedSuit(suit: Suit): boolean {
  return suit === "♥" || suit === "♦";
}

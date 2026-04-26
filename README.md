# Matka

A website for playing the in-between card game with friends. No real money — it just keeps track of numbers so nobody has to argue about who owes what.

We used to play this at get-togethers and someone always forgot the running totals. So now there's this.

---

## The Game

Everyone puts a small amount into the pot. On your turn, you get two cards. You bet on whether the next card will fall between them. If it does, you take your bet from the pot. If it doesn't, you put that much in.

There's three bet options:
- **Small** — fixed low amount
- **Custom** — whatever you want, up to the pot
- **Matka** — the entire pot. this is where friendships get tested

You can also just pass.

When the pot empties, everyone antes up again and you keep going.

### Couple things worth knowing
- Ace is always 1, not 14
- If the third card matches one of your two cards, that's a loss
- If you get dealt consecutive cards (like 7-8) where nothing can fit between, it auto re-deals

---

## Using It

One person creates a room, gets a code. Everyone else opens the link or punches in the code on their phone. No accounts, no sign-ups — just type your name and you're in.

It's a website. Works on anything with a browser.

---

## Running Locally

```bash
git clone https://github.com/yourname/matka.git
cd matka
npm install
```

Add your Firebase keys to `.env.local`:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_DATABASE_URL=...
```

```bash
npm run dev
```

---

## How It's Built

Next.js, TypeScript, Tailwind, Firebase Realtime DB. Game state lives in a single Firebase document per room. Everyone reads from it, the active player writes to it. No backend, no WebSockets — it's a turn-based card game, polling every 1.5 seconds is more than enough.

Card dealing happens client-side. Yes, someone could technically mess with it. No, it doesn't matter — there's no real money and if someone's inspecting network requests to cheat at a friend group card game, that's their problem to sort out.

---

## Why "Matka"

Betting the entire pot is called a Matka. It's the move that makes everyone at the table go quiet for a second. Felt right as the name.

---

## License

MIT
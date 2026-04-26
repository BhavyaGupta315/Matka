export const MAX_NAME = 15;
export const MAX_ID = 64;
export const MAX_ANTE = 1_000_000;

export function cleanName(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.trim().slice(0, MAX_NAME);
}

export function cleanId(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim().slice(0, MAX_ID);
  if (!/^[A-Za-z0-9_-]+$/.test(trimmed)) return "";
  return trimmed;
}

export function cleanAnte(raw: unknown): number {
  const n = Math.floor(Number(raw));
  if (!Number.isFinite(n) || n < 1) return 10;
  return Math.min(n, MAX_ANTE);
}

export function cleanAmount(raw: unknown): number | null {
  const n = Math.floor(Number(raw));
  if (!Number.isFinite(n) || n < 1) return null;
  return Math.min(n, MAX_ANTE);
}

export function cleanCode(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const t = raw.trim().toUpperCase().slice(0, 6);
  return /^[A-Z0-9]{6}$/.test(t) ? t : "";
}

import type { Question } from "./types";

/** Stable UTC day key, e.g. 2026-10-28. */
export function dayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function daySeed(key: string): number {
  let hash = 2166136261;
  for (let i = 0; i < key.length; i += 1) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** One lot for the whole world that UTC day. Empty board returns undefined. */
export function lotOfTheDay(board: Question[], date = new Date()): Question | undefined {
  if (board.length === 0) return undefined;
  return board[daySeed(dayKey(date)) % board.length];
}

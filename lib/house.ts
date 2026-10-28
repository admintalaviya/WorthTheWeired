export const HOUSE_ROWS = 5;
export const HOUSE_COLS = 8;
export const HOUSE_SEATS = HOUSE_ROWS * HOUSE_COLS;

export const HOUSE_MIDDLE_ROW = Math.floor(HOUSE_ROWS / 2);

export function seatIndex(lowerPercent: number, alone: boolean): number {
  if (alone) return Math.floor((HOUSE_SEATS - 1) / 2);
  const clamped = Math.min(100, Math.max(0, lowerPercent));
  return Math.round((clamped / 100) * (HOUSE_SEATS - 1));
}

export function houseLine(lowerPercent: number, alone: boolean, yours: boolean): string {
  const row = Math.floor(seatIndex(lowerPercent, alone) / HOUSE_COLS);
  const who = yours ? "You" : "They";
  if (row === HOUSE_MIDDLE_ROW) return `${who} named what the Internet named.`;
  if (row < HOUSE_MIDDLE_ROW) return `${who} left the Internet toward the lighter tags.`;
  return `${who} left the Internet toward the heavier tags.`;
}

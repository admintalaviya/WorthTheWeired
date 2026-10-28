import type { QuestionType } from "./types";

const MIN_USD = 1;
const MAX_USD = 100_000_000;

function roundOpening(value: number): number {
  const amount = Math.max(1, value);
  if (amount < 25) return Math.round(amount);
  if (amount < 150) return Math.round(amount / 5) * 5;
  if (amount < 1000) return Math.round(amount / 10) * 10;
  if (amount < 10_000) return Math.round(amount / 50) * 50;
  if (amount < 100_000) return Math.round(amount / 100) * 100;
  if (amount < 1_000_000) return Math.round(amount / 1000) * 1000;
  return Math.round(amount / 10_000) * 10_000;
}

const STOP = new Set(
  `how much would you your someone have has to be a an the for of it and or in on with that this my me do if is are their them they our we can just not no from into than then what when who whom which while up out about per pay paid charge need needs`.split(
    " ",
  ),
);

export function lotWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP.has(word));
}

function clean(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function hasLink(value: string): boolean {
  return /https?:|www\.|@/i.test(value);
}

export function formatLot(input: {
  type: string;
  title: string;
  deck: string;
}): { ok: true; type: QuestionType; title: string; deck: string } | { ok: false; error: string } {
  const type = input.type === "name" || input.type === "worth" ? input.type : null;
  if (!type) return { ok: false, error: "Pick a pile. Name your price, or what’s it worth." };

  const title = clean(input.title);
  const deck = clean(input.deck);
  if (hasLink(title) || hasLink(deck)) {
    return { ok: false, error: "Leave the links out. A lot is a question, not a listing." };
  }
  if (!/^how much\b/i.test(title)) {
    return { ok: false, error: "Start the lot with “How much”. The board is a price catalog." };
  }
  if (!title.endsWith("?")) return { ok: false, error: "End it with a question mark. A lot is a question." };
  if (title.length < 36) return { ok: false, error: "Give it a few more words. Name the thing and the catch." };
  if (title.length > 140) return { ok: false, error: "That title is a paragraph. Keep it to one question." };
  if (lotWords(title).length < 3) {
    return { ok: false, error: "Name the thing and the catch. The board already knows it is a price." };
  }
  if (deck.length < 20) return { ok: false, error: "Add the catch. One line on what the deal actually is." };
  if (deck.length > 160) return { ok: false, error: "The catch is a paragraph. Keep it to one line." };
  return { ok: true, type, title, deck };
}

export function duplicateOf(
  title: string,
  lots: readonly { title: string; lot?: string }[],
): { title: string; lot?: string } | undefined {
  const mine = lotWords(title);
  let best: { title: string; lot?: string; score: number } | undefined;
  for (const lot of lots) {
    const theirs = lotWords(lot.title);
    if (theirs.length === 0) continue;
    const shared = mine.filter((word) => theirs.includes(word));
    const score = shared.length / Math.min(mine.length, theirs.length);
    if (shared.length >= 2 && score >= 0.6 && (!best || score > best.score)) {
      best = { title: lot.title, lot: lot.lot, score };
    }
  }
  return best ? { title: best.title, lot: best.lot } : undefined;
}

export function slugFromTitle(title: string): string {
  const slug = lotWords(title).slice(0, 5).join("-");
  return slug.slice(0, 48).replace(/-$/, "") || "lot";
}

export function uniqueSlug(base: string, used: ReadonlySet<string>): string {
  if (!used.has(base)) return base;
  for (let n = 2; n < 40; n += 1) {
    const candidate = `${base}-${n}`;
    if (!used.has(candidate)) return candidate;
  }
  return `${base}-extra`;
}

export function unusedLot(used: ReadonlySet<string>, seed: string): string | undefined {
  let hash = 2166136261;
  for (const char of seed) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  const start = (hash >>> 0) % 99;
  for (let step = 0; step < 99; step += 1) {
    const lot = String(((start + step) % 99) + 1).padStart(2, "0");
    if (!used.has(lot)) return lot;
  }
  return undefined;
}

export function lotSeed(slug: string): number {
  let hash = 2166136261;
  for (const char of slug) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return 20000 + ((hash >>> 0) % 50000);
}

export function openingFromMiddle(medianUsd: number): {
  medianUsd: number;
  sigma: number;
  count: number;
  lowUsd: number;
  highUsd: number;
} | null {
  if (!Number.isFinite(medianUsd) || medianUsd < MIN_USD || medianUsd > MAX_USD) return null;
  const lowUsd = Math.max(MIN_USD, roundOpening(medianUsd / 20));
  let highUsd = Math.min(MAX_USD, roundOpening(medianUsd * 25));
  if (highUsd <= lowUsd) highUsd = Math.min(MAX_USD, roundOpening(lowUsd * 10));
  return { medianUsd, sigma: 1, count: 48, lowUsd, highUsd };
}

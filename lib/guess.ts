import { cookies } from "next/headers";

export type LockedGuess = {
  slug: string;
  amount: number;
  currency: string;
  amountUsd: number;
};

const PREFIX = "wtw_g_";

export function guessCookieName(slug: string): string {
  return `${PREFIX}${slug}`;
}

export async function lockGuess(guess: LockedGuess) {
  const jar = await cookies();
  jar.set(guessCookieName(guess.slug), `${guess.amount}|${guess.currency}|${guess.amountUsd}`, {
    path: "/",
    maxAge: 60 * 60 * 24,
    sameSite: "lax",
    httpOnly: true,
  });
}

export async function readGuess(slug: string): Promise<LockedGuess | undefined> {
  const jar = await cookies();
  const raw = jar.get(guessCookieName(slug))?.value;
  if (!raw) return undefined;
  const [amountText, currency, usdText] = raw.split("|");
  const amount = Number(amountText);
  const amountUsd = Number(usdText);
  if (!currency || !Number.isFinite(amount) || !Number.isFinite(amountUsd)) return undefined;
  return { slug, amount, currency, amountUsd };
}

export async function clearGuess(slug: string) {
  const jar = await cookies();
  jar.delete(guessCookieName(slug));
}

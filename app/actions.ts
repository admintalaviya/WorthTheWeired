"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { challengeTarget, findVisitorAnswer } from "@/lib/community";
import {
  MAX_USD,
  MIN_USD,
  formatMoney,
  isCurrency,
  maximumAmount,
  minimumAmount,
  parseAmount,
  toUsd,
} from "@/lib/currency";
import { getQuestion } from "@/lib/questions";
import { allowSubmission, writeVisitorAnswer } from "@/lib/persistence";
import { comparisonRates } from "@/lib/rates";
import { sessionId } from "@/lib/session";

export type SubmitState = { error: string | null };

export async function submitPrice(_previous: SubmitState, formData: FormData): Promise<SubmitState> {
  const slug = String(formData.get("slug") ?? "");
  const currency = String(formData.get("currency") ?? "");
  const question = getQuestion(slug);
  if (!question) return { error: "That lot is not on the board." };
  if (!isCurrency(currency)) return { error: "Pick a currency the catalog can print." };

  const sid = await sessionId();
  const versus = challengeTarget(String(formData.get("versus") ?? ""), slug, sid);
  const withVersus = (cardId: string) =>
    versus ? `/q/${slug}/card/${cardId}?vs=${encodeURIComponent(versus.id)}` : `/q/${slug}/card/${cardId}`;
  const existing = findVisitorAnswer(sid, slug);
  if (existing) redirect(withVersus(existing.id));

  const rates = await comparisonRates();
  if (!rates.perUsd[currency]) return { error: "Pick a currency the catalog can print." };

  const amount = parseAmount(String(formData.get("amount") ?? ""), currency);
  if (amount === null) {
    return { error: "Use a plain number. Commas are fine. Essays are not." };
  }

  const amountUsd = toUsd(amount, currency, rates);
  if (amountUsd < MIN_USD) {
    return {
      error: `That’s below the smallest tag we print (${formatMoney(minimumAmount(currency, rates), currency)}).`,
    };
  }
  if (amountUsd > MAX_USD) {
    return {
      error: `That’s above the largest tag we print (${formatMoney(maximumAmount(currency, rates), currency)}).`,
    };
  }
  if (!allowSubmission(sid)) {
    return { error: "Easy. The paddle has a limit. Try another lot in a little while." };
  }

  const again = findVisitorAnswer(sid, slug);
  if (again) redirect(withVersus(again.id));

  const id = crypto.randomUUID();
  writeVisitorAnswer({
    id,
    questionSlug: slug,
    sessionId: sid,
    amount,
    currency,
    amountUsd,
    createdAt: new Date().toISOString(),
    source: "visitor",
  });
  redirect(withVersus(id));
}

export async function setCurrency(formData: FormData) {
  const code = String(formData.get("currency") ?? "");
  const rates = await comparisonRates();
  if (!isCurrency(code) || !rates.perUsd[code]) return;
  const jar = await cookies();
  jar.set("wtw_ccy", code, {
    path: "/",
    maxAge: 60 * 60 * 24 * 400,
    sameSite: "lax",
    httpOnly: false,
  });
}

"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { boardQuestions, findQuestion } from "@/lib/catalog";
import { challengeTarget, findVisitorAnswer, findVisitorById } from "@/lib/community";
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
import { deskSecret, keysMatch } from "@/lib/desk";
import { lockGuess } from "@/lib/guess";
import { duplicateOf, formatLot, openingFromMiddle, slugFromTitle, uniqueSlug, unusedLot } from "@/lib/lots";
import { comparisonRates } from "@/lib/rates";
import { isReportReason } from "@/lib/reports";
import { sessionId } from "@/lib/session";
import {
  allowAnotherProposal,
  allowAnotherReport,
  allowAnotherTag,
  approveProposal,
  clearReport,
  proposals,
  rejectProposal,
  saveProposal,
  saveReport,
  lookupVisitorAnswer,
  saveVisitorAnswer,
} from "@/lib/store";

export type SubmitState = { error: string | null };

export async function submitPrice(_previous: SubmitState, formData: FormData): Promise<SubmitState> {
  const slug = String(formData.get("slug") ?? "");
  const currency = String(formData.get("currency") ?? "");
  const question = await findQuestion(slug);
  if (!question) return { error: "That lot is not on the board." };
  if (!isCurrency(currency)) return { error: "Pick a currency the catalog can print." };

  const sid = await sessionId();
  const versus = await challengeTarget(String(formData.get("versus") ?? ""), slug, sid);
  const withVersus = (cardId: string) =>
    versus ? `/q/${slug}/card/${cardId}?vs=${encodeURIComponent(versus.id)}` : `/q/${slug}/card/${cardId}`;
  const existing = await findVisitorAnswer(sid, slug);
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
  if (!(await allowAnotherTag(sid))) {
    return { error: "Easy. The paddle has a limit. Try another lot in a little while." };
  }

  const again = await findVisitorAnswer(sid, slug);
  if (again) redirect(withVersus(again.id));

  const guessAmount = parseAmount(String(formData.get("guess") ?? ""), currency);
  if (guessAmount !== null) {
    const guessUsd = toUsd(guessAmount, currency, rates);
    if (guessUsd >= MIN_USD && guessUsd <= MAX_USD) {
      await lockGuess({ slug, amount: guessAmount, currency, amountUsd: guessUsd });
    }
  }

  const id = crypto.randomUUID();
  const saved = await saveVisitorAnswer({
    id,
    questionSlug: slug,
    sessionId: sid,
    amount,
    currency,
    amountUsd,
    createdAt: new Date().toISOString(),
    source: "visitor",
  });
  if (saved === "exists") {
    const raced = await lookupVisitorAnswer(sid, slug);
    if (raced) redirect(withVersus(raced.id));
    return { error: "That tag is already stamped." };
  }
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

export async function submitProposal(_previous: SubmitState, formData: FormData): Promise<SubmitState> {
  const formatted = formatLot({
    type: String(formData.get("type") ?? ""),
    title: String(formData.get("title") ?? ""),
    deck: String(formData.get("deck") ?? ""),
  });
  if (!formatted.ok) return { error: formatted.error };

  const sid = await sessionId();
  const held = await proposals();
  const waiting = held.filter((proposal) => proposal.sessionId === sid && proposal.status === "pending");
  if (waiting.length >= 3) {
    return { error: "Three lots are already waiting on you. Let the desk catch up." };
  }
  if (!(await allowAnotherProposal(sid))) {
    return { error: "Easy. The desk has a limit. Try another lot in a little while." };
  }

  const board = await boardQuestions();
  const dup = duplicateOf(formatted.title, [
    ...board.map((question) => ({ title: question.title, lot: question.lot })),
    ...held.filter((proposal) => proposal.status !== "approved").map((proposal) => ({ title: proposal.title })),
  ]);
  if (dup) {
    return {
      error: dup.lot
        ? `That sits too close to lot ${dup.lot}. The board keeps one of each.`
        : "That sits too close to a lot already in the pile.",
    };
  }

  const id = crypto.randomUUID();
  await saveProposal({
    id,
    sessionId: sid,
    type: formatted.type,
    title: formatted.title,
    deck: formatted.deck,
    status: "pending",
    slug: null,
    lot: null,
    medianUsd: null,
    sigma: null,
    count: null,
    lowUsd: null,
    highUsd: null,
    createdAt: new Date().toISOString(),
  });
  redirect(`/propose/${id}`);
}

const DESK = "wtw_desk";

async function deskOpen(): Promise<boolean> {
  const secret = deskSecret();
  if (!secret) return false;
  const jar = await cookies();
  return keysMatch(jar.get(DESK)?.value ?? "", secret);
}

export async function unlockDesk(formData: FormData) {
  const secret = deskSecret();
  const offered = String(formData.get("key") ?? "");
  if (!secret || !keysMatch(offered, secret)) redirect("/review?denied=1");
  const jar = await cookies();
  jar.set(DESK, secret, {
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });
  redirect("/review");
}

function notedPath(slug: string, answerId: string, versus: string): string {
  const params = new URLSearchParams();
  if (/^[0-9a-f-]{36}$/i.test(versus)) params.set("vs", versus);
  params.set("noted", "1");
  const query = params.toString();
  return answerId ? `/q/${slug}/card/${answerId}?${query}` : `/q/${slug}?${query}`;
}

export async function submitReport(_previous: SubmitState, formData: FormData): Promise<SubmitState> {
  const slug = String(formData.get("slug") ?? "");
  const answerId = String(formData.get("answerId") ?? "").trim();
  const reason = String(formData.get("reason") ?? "");
  if (!isReportReason(reason)) return { error: "Pick a reason." };

  const question = await findQuestion(slug);
  if (!question) return { error: "That lot is not on the board." };
  if (answerId) {
    const answer = await findVisitorById(answerId);
    if (!answer || answer.questionSlug !== slug) return { error: "That tag is not on this lot." };
  }

  const sid = await sessionId();
  if (!(await allowAnotherReport(sid))) {
    return { error: "Easy. The desk has a limit. Try again in a little while." };
  }

  const saved = await saveReport({
    id: crypto.randomUUID(),
    sessionId: sid,
    questionSlug: slug,
    answerId: answerId || null,
    reason,
    status: "open",
    createdAt: new Date().toISOString(),
  });
  if (saved === "exists") return { error: "You already sent this one to the desk." };
  redirect(notedPath(slug, answerId, String(formData.get("versus") ?? "")));
}

export async function seenReport(formData: FormData) {
  if (!(await deskOpen())) redirect("/review?denied=1");
  const cleared = await clearReport(String(formData.get("id") ?? ""));
  redirect(cleared ? "/review?cleared=1" : "/review");
}

export type ReviewState = { error: string | null };

export async function reviewLot(_previous: ReviewState, formData: FormData): Promise<ReviewState> {
  if (!(await deskOpen())) return { error: "The desk is closed." };
  const id = String(formData.get("id") ?? "");
  const intent = String(formData.get("intent") ?? "");
  const held = (await proposals()).find((proposal) => proposal.id === id && proposal.status === "pending");
  if (!held) return { error: "That lot already left the desk." };

  if (intent === "reject") {
    await rejectProposal(id);
    redirect("/review?left=1");
  }

  const middle = parseAmount(String(formData.get("middle") ?? ""), "USD");
  const opening = middle === null ? null : openingFromMiddle(middle);
  if (!opening) return { error: "The opening middle is a plain USD number, from 1 to 100,000,000." };

  const board = await boardQuestions();
  const heldLots = await proposals();
  const usedLots = new Set([
    ...board.map((question) => question.lot),
    ...heldLots.flatMap((proposal) => (proposal.lot ? [proposal.lot] : [])),
  ]);
  const usedSlugs = new Set([
    ...board.map((question) => question.slug),
    ...heldLots.flatMap((proposal) => (proposal.slug ? [proposal.slug] : [])),
  ]);
  let slug = uniqueSlug(slugFromTitle(held.title), usedSlugs);
  let lot = unusedLot(usedLots, held.id);
  if (!lot) return { error: "Ninety-nine lots fill the drawer." };

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const result = await approveProposal(id, {
      slug,
      lot,
      type: held.type,
      title: held.title,
      deck: held.deck,
      ...opening,
    });
    if (result === "ok") redirect(`/review?printed=${encodeURIComponent(lot)}`);
    if (result === "missing") return { error: "That lot already left the desk." };
    usedSlugs.add(slug);
    usedLots.add(lot);
    slug = uniqueSlug(slugFromTitle(held.title), usedSlugs);
    const next = unusedLot(usedLots, `${held.id}-${attempt}`);
    if (!next) return { error: "Ninety-nine lots fill the drawer." };
    lot = next;
  }
  return { error: "That lot number was just taken. Try the stamp again." };
}

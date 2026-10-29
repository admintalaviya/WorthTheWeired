"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createMagicToken, findUserByHandle, setUserHandle } from "@/lib/accounts";
import { clearUserCookie, currentUser } from "@/lib/auth";
import { boardQuestions, findQuestion } from "@/lib/catalog";
import { authorForSession, deskSessions, ownsSession } from "@/lib/continuity";
import { challengeTarget, findVisitorAnswer, findVisitorById } from "@/lib/community";
import { followUser, unfollowUser } from "@/lib/follows";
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
import { formatHandle } from "@/lib/handle";
import { duplicateOf, formatLot, openingFromMiddle, slugFromTitle, uniqueSlug, unusedLot } from "@/lib/lots";
import { sendLotPrinted, sendMagicLink } from "@/lib/mail";
import { comparisonRates } from "@/lib/rates";
import { isReportReason } from "@/lib/reports";
import { sessionId } from "@/lib/session";
import { formatNote, isStampKind } from "@/lib/stamps";
import {
  allowAnotherProposal,
  allowAnotherReport,
  allowAnotherStamp,
  allowAnotherTag,
  approveProposal,
  clearReport,
  clearTagStamp,
  proposals,
  rejectProposal,
  saveProposal,
  saveReport,
  saveTagStamp,
  setAnswerNote,
  summarizeStamps,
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
  const [sessions, user] = await Promise.all([deskSessions(), currentUser()]);
  const userId = user?.id ?? null;
  const versus = await challengeTarget(String(formData.get("versus") ?? ""), slug, sessions, userId);
  const withVersus = (cardId: string) =>
    versus ? `/q/${slug}/card/${cardId}?vs=${encodeURIComponent(versus.id)}` : `/q/${slug}/card/${cardId}`;
  const existing = await findVisitorAnswer(sessions, slug, userId);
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
  if (!(await allowAnotherTag(sessions))) {
    return { error: "Easy. The paddle has a limit. Try another lot in a little while." };
  }

  const again = await findVisitorAnswer(sessions, slug, userId);
  if (again) redirect(withVersus(again.id));

  const noted = formatNote(String(formData.get("note") ?? ""));
  if (!noted.ok) return { error: noted.error };

  const id = crypto.randomUUID();
  const saved = await saveVisitorAnswer({
    id,
    questionSlug: slug,
    sessionId: sid,
    userId,
    amount,
    currency,
    amountUsd,
    note: noted.note,
    createdAt: new Date().toISOString(),
    source: "visitor",
  });
  if (saved === "exists") {
    const raced = await lookupVisitorAnswer(sessions, slug, userId);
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
  const sessions = await deskSessions();
  const held = await proposals();
  const waiting = held.filter((proposal) => ownsSession(sessions, proposal.sessionId) && proposal.status === "pending");
  if (waiting.length >= 3) {
    return { error: "Three lots are already waiting on you. Let the desk catch up." };
  }
  if (!(await allowAnotherProposal(sessions))) {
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
  const sessions = await deskSessions();
  if (!(await allowAnotherReport(sessions))) {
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

  const typeRaw = String(formData.get("type") ?? "");
  const type = typeRaw === "name" || typeRaw === "worth" ? typeRaw : null;
  if (!type) return { error: "Pick which pile this lot belongs on." };

  const title = String(formData.get("title") ?? "").trim().replace(/\s+/g, " ");
  const deck = String(formData.get("deck") ?? "").trim().replace(/\s+/g, " ");
  if (title.length < 12 || title.length > 160) {
    return { error: "The question needs between 12 and 160 characters." };
  }
  if (deck.length < 8 || deck.length > 200) {
    return { error: "The catch needs between 8 and 200 characters." };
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
  let slug = uniqueSlug(slugFromTitle(title), usedSlugs);
  let lot = unusedLot(usedLots, held.id);
  if (!lot) return { error: "Ninety-nine lots fill the drawer." };

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const result = await approveProposal(id, {
      slug,
      lot,
      type,
      title,
      deck,
      ...opening,
    });
    if (result === "ok") {
      const mail = await notifyProposer(held.sessionId, { title, lot, slug });
      const params = new URLSearchParams({ printed: lot, mail });
      redirect(`/review?${params.toString()}`);
    }
    if (result === "missing") return { error: "That lot already left the desk." };
    usedSlugs.add(slug);
    usedLots.add(lot);
    slug = uniqueSlug(slugFromTitle(title), usedSlugs);
    const next = unusedLot(usedLots, `${held.id}-${attempt}`);
    if (!next) return { error: "Ninety-nine lots fill the drawer." };
    lot = next;
  }
  return { error: "That lot number was just taken. Try the stamp again." };
}

async function notifyProposer(
  proposalSessionId: string,
  lot: { title: string; lot: string; slug: string },
): Promise<"sent" | "skip" | "unset" | "fail"> {
  const author = await authorForSession(proposalSessionId);
  if (!author?.email) return "skip";
  const result = await sendLotPrinted(author.email, lot);
  if (result.sent) return "sent";
  if (result.reason.includes("Mail is not set")) return "unset";
  return "fail";
}

export type AccountState = {
  error: string | null;
  sent?: boolean;
  link?: string | null;
  note?: string | null;
};

export async function requestMagicLink(_previous: AccountState, formData: FormData): Promise<AccountState> {
  const email = String(formData.get("email") ?? "");
  const created = await createMagicToken(email);
  if ("error" in created) return { error: created.error, sent: false, link: null, note: null };

  const mail = await sendMagicLink(created.token.email, created.raw);
  if (mail.sent) {
    return { error: null, sent: true, link: null, note: "Check your email for a sign-in link. It expires in 20 minutes." };
  }
  return {
    error: null,
    sent: true,
    link: mail.link,
    note: mail.reason,
  };
}

export async function saveHandle(_previous: AccountState, formData: FormData): Promise<AccountState> {
  const user = await currentUser();
  if (!user) return { error: "Sign in first.", sent: false, link: null, note: null };

  const raw = String(formData.get("handle") ?? "");
  if (!raw.trim()) {
    const cleared = await setUserHandle(user.id, null);
    if ("error" in cleared) return { error: cleared.error, sent: false, link: null, note: null };
    return { error: null, sent: false, link: null, note: "Handle cleared. Your tags stay anonymous again." };
  }

  const formatted = formatHandle(raw);
  if (!formatted.ok) return { error: formatted.error, sent: false, link: null, note: null };

  const saved = await setUserHandle(user.id, formatted.handle);
  if ("error" in saved) return { error: saved.error, sent: false, link: null, note: null };
  return { error: null, sent: false, link: null, note: `You’re @${saved.handle} now.` };
}

export async function signOutAccount() {
  await clearUserCookie();
  redirect("/account");
}

export async function followHandle(formData: FormData) {
  const user = await currentUser();
  const handle = String(formData.get("handle") ?? "").trim().toLowerCase();
  if (!user) redirect("/account");
  const target = await findUserByHandle(handle);
  if (!target?.handle) redirect("/explore");
  await followUser(user.id, target.id);
  redirect(`/u/${target.handle}`);
}

export async function unfollowHandle(formData: FormData) {
  const user = await currentUser();
  const handle = String(formData.get("handle") ?? "").trim().toLowerCase();
  if (!user) redirect("/account");
  const target = await findUserByHandle(handle);
  if (!target?.handle) redirect("/explore");
  await unfollowUser(user.id, target.id);
  redirect(`/u/${target.handle}`);
}

export type NoteState = { error: string | null; note?: string | null };

export async function saveTagNote(_previous: NoteState, formData: FormData): Promise<NoteState> {
  const answerId = String(formData.get("answerId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const answer = await findVisitorById(answerId);
  if (!answer || answer.questionSlug !== slug) return { error: "That tag is not on this lot." };

  const [sessions, user] = await Promise.all([deskSessions(), currentUser()]);
  const yours = ownsSession(sessions, answer.sessionId) || Boolean(user && answer.userId === user.id);
  if (!yours) return { error: "Only the person who named this can add a line." };

  const formatted = formatNote(String(formData.get("note") ?? ""));
  if (!formatted.ok) return { error: formatted.error, note: answer.note };

  const saved = await setAnswerNote(answer.id, formatted.note);
  if (saved === "missing") return { error: "That tag left the board." };
  redirect(`/q/${slug}/card/${answer.id}`);
}

export async function stampTag(formData: FormData) {
  const answerId = String(formData.get("answerId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const kind = String(formData.get("stamp") ?? "");
  const versus = String(formData.get("versus") ?? "");
  const answer = await findVisitorById(answerId);
  if (!answer || answer.questionSlug !== slug) redirect(`/explore`);
  if (!isStampKind(kind)) redirect(`/q/${slug}/card/${answerId}`);

  const [sessions, user, sid] = await Promise.all([deskSessions(), currentUser(), sessionId()]);
  if (!(await allowAnotherStamp(sessions))) {
    redirect(`/q/${slug}/card/${answerId}${versus ? `?vs=${encodeURIComponent(versus)}` : ""}`);
  }

  const summary = await summarizeStamps(answerId, sessions, user?.id);
  if (summary.yours === kind) {
    await clearTagStamp(answerId, sessions, user?.id);
  } else {
    await saveTagStamp({
      id: crypto.randomUUID(),
      answerId,
      sessionId: sid,
      userId: user?.id ?? null,
      stamp: kind,
      createdAt: new Date().toISOString(),
    });
  }

  const params = new URLSearchParams();
  if (/^[0-9a-f-]{36}$/i.test(versus)) params.set("vs", versus);
  const query = params.toString();
  redirect(`/q/${slug}/card/${answerId}${query ? `?${query}` : ""}`);
}

import { cache } from "react";
import {
  database,
  databaseConfigured,
  isUniqueViolation,
  proposalToQuestion,
  rowToAnswer,
  rowToProposal,
  rowToReport,
} from "./db";
import {
  readProposals,
  readReports,
  readVisitorAnswers,
  writeProposals,
  writeReports,
  writeVisitorAnswer,
  writeVisitorAnswers,
} from "./persistence";
import type { Answer, Proposal, Question, Report } from "./types";

const TAGS_PER_HOUR = 30;
const PROPOSALS_PER_HOUR = 6;
const REPORTS_PER_HOUR = 6;

async function touch() {
  const { connection } = await import("next/server");
  await connection();
}

export const visitorAnswers = cache(async (): Promise<Answer[]> => {
  await touch();
  const sql = await database();
  if (!sql) return readVisitorAnswers();
  const rows = await sql`SELECT id, question_slug, session_id, user_id, amount, currency, amount_usd, note, created_at FROM answers`;
  return rows.flatMap((row) => {
    const answer = rowToAnswer(row);
    return answer ? [answer] : [];
  });
});

export async function lookupVisitorAnswer(
  sessionIds: string | string[],
  slug: string,
  userId?: string | null,
): Promise<Answer | undefined> {
  const sessions = Array.isArray(sessionIds) ? sessionIds : [sessionIds];
  const set = new Set(sessions);
  await touch();
  const sql = await database();
  if (!sql) {
    return readVisitorAnswers()
      .filter((answer) => {
        if (answer.questionSlug !== slug) return false;
        if (userId && answer.userId === userId) return true;
        return set.has(answer.sessionId);
      })
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];
  }
  if (userId) {
    const byUser = await sql`SELECT id, question_slug, session_id, user_id, amount, currency, amount_usd, note, created_at FROM answers
      WHERE user_id = ${userId} AND question_slug = ${slug}
      ORDER BY created_at ASC LIMIT 1`;
    if (byUser[0]) return rowToAnswer(byUser[0]);
  }
  if (sessions.length === 1) {
    const rows = await sql`SELECT id, question_slug, session_id, user_id, amount, currency, amount_usd, note, created_at FROM answers
      WHERE session_id = ${sessions[0]} AND question_slug = ${slug} LIMIT 1`;
    return rows[0] ? rowToAnswer(rows[0]) : undefined;
  }
  const rows = await sql`SELECT id, question_slug, session_id, user_id, amount, currency, amount_usd, note, created_at FROM answers
    WHERE question_slug = ${slug} AND session_id = ANY(${sessions})
    ORDER BY created_at ASC LIMIT 1`;
  return rows[0] ? rowToAnswer(rows[0]) : undefined;
}

export async function saveVisitorAnswer(answer: Answer): Promise<"saved" | "exists"> {
  await touch();
  const sql = await database();
  if (!sql) return writeVisitorAnswer(answer);
  try {
    await sql`INSERT INTO answers (id, question_slug, session_id, user_id, amount, currency, amount_usd, note, created_at)
      VALUES (${answer.id}, ${answer.questionSlug}, ${answer.sessionId}, ${answer.userId}, ${answer.amount}, ${answer.currency}, ${answer.amountUsd}, ${answer.note}, ${answer.createdAt})`;
    return "saved";
  } catch (error) {
    if (isUniqueViolation(error)) return "exists";
    throw error;
  }
}

export async function setAnswerNote(answerId: string, note: string | null): Promise<"ok" | "missing"> {
  await touch();
  const sql = await database();
  if (!sql) {
    const answers = readVisitorAnswers();
    const index = answers.findIndex((answer) => answer.id === answerId);
    if (index < 0) return "missing";
    answers[index] = { ...answers[index], note };
    writeVisitorAnswers(answers);
    return "ok";
  }
  const rows = await sql`UPDATE answers SET note = ${note} WHERE id = ${answerId} RETURNING id`;
  return rows.length ? "ok" : "missing";
}

/** Attach an account to guest tags from this browser when they sign in, skipping lots they already tagged. */
export async function claimSessionAnswers(sessionId: string, userId: string): Promise<void> {
  if (!sessionId || sessionId === "anonymous" || !userId) return;
  await touch();
  const sql = await database();
  if (!sql) {
    const answers = readVisitorAnswers();
    let changed = false;
    const owned = new Set(
      answers.filter((answer) => answer.userId === userId).map((answer) => answer.questionSlug),
    );
    for (const answer of answers) {
      if (answer.sessionId !== sessionId || answer.userId) continue;
      if (owned.has(answer.questionSlug)) continue;
      answer.userId = userId;
      owned.add(answer.questionSlug);
      changed = true;
    }
    if (changed) writeVisitorAnswers(answers);
    return;
  }
  await sql`
    UPDATE answers SET user_id = ${userId}
    WHERE session_id = ${sessionId}
      AND user_id IS NULL
      AND question_slug NOT IN (
        SELECT question_slug FROM answers WHERE user_id = ${userId}
      )
  `;
}

export async function allowAnotherTag(sessionIds: string | string[]): Promise<boolean> {
  const set = new Set(Array.isArray(sessionIds) ? sessionIds : [sessionIds]);
  await touch();
  const cutoff = Date.now() - 60 * 60 * 1000;
  const recent = (await visitorAnswers()).filter((answer) => {
    if (!set.has(answer.sessionId)) return false;
    return Date.parse(answer.createdAt) >= cutoff;
  });
  return recent.length < TAGS_PER_HOUR;
}

export const proposals = cache(async (): Promise<Proposal[]> => {
  await touch();
  const sql = await database();
  if (!sql) return readProposals();
  const rows = await sql`SELECT id, session_id, type, title, deck, status, slug, lot, median_usd, sigma, opening_count, low_usd, high_usd, created_at
    FROM suggestions ORDER BY created_at ASC`;
  return rows.flatMap((row) => {
    const proposal = rowToProposal(row);
    return proposal ? [proposal] : [];
  });
});

export async function saveProposal(proposal: Proposal) {
  await touch();
  const sql = await database();
  if (!sql) {
    const current = readProposals();
    current.push(proposal);
    writeProposals(current);
    return;
  }
  await sql`INSERT INTO suggestions (id, session_id, type, title, deck, status, created_at)
    VALUES (${proposal.id}, ${proposal.sessionId}, ${proposal.type}, ${proposal.title}, ${proposal.deck}, ${proposal.status}, ${proposal.createdAt})`;
}

export async function allowAnotherProposal(sessionIds: string | string[]): Promise<boolean> {
  const set = new Set(Array.isArray(sessionIds) ? sessionIds : [sessionIds]);
  const recent = (await proposals()).filter((proposal) => {
    if (!set.has(proposal.sessionId)) return false;
    return Date.now() - Date.parse(proposal.createdAt) < 60 * 60 * 1000;
  });
  return recent.length < PROPOSALS_PER_HOUR;
}

export async function approveProposal(
  id: string,
  question: Question,
): Promise<"ok" | "missing" | "taken"> {
  await touch();
  const sql = await database();
  if (!sql) {
    const current = readProposals();
    const proposal = current.find((item) => item.id === id && item.status === "pending");
    if (!proposal) return "missing";
    if (current.some((item) => item.id !== id && (item.slug === question.slug || item.lot === question.lot))) return "taken";
    proposal.status = "approved";
    proposal.type = question.type;
    proposal.title = question.title;
    proposal.deck = question.deck;
    proposal.slug = question.slug;
    proposal.lot = question.lot;
    proposal.medianUsd = question.medianUsd;
    proposal.sigma = question.sigma;
    proposal.count = question.count;
    proposal.lowUsd = question.lowUsd;
    proposal.highUsd = question.highUsd;
    writeProposals(current);
    return "ok";
  }
  try {
    const rows = await sql`UPDATE suggestions SET
      status = 'approved',
      type = ${question.type},
      title = ${question.title},
      deck = ${question.deck},
      slug = ${question.slug},
      lot = ${question.lot},
      median_usd = ${question.medianUsd},
      sigma = ${question.sigma},
      opening_count = ${question.count},
      low_usd = ${question.lowUsd},
      high_usd = ${question.highUsd},
      reviewed_at = now()
      WHERE id = ${id} AND status = 'pending'
      RETURNING id`;
    return rows.length ? "ok" : "missing";
  } catch (error) {
    if (isUniqueViolation(error)) return "taken";
    throw error;
  }
}

export async function rejectProposal(id: string): Promise<boolean> {
  await touch();
  const sql = await database();
  if (!sql) {
    const current = readProposals();
    const proposal = current.find((item) => item.id === id && item.status === "pending");
    if (!proposal) return false;
    proposal.status = "rejected";
    writeProposals(current);
    return true;
  }
  const rows = await sql`UPDATE suggestions SET status = 'rejected', reviewed_at = now()
    WHERE id = ${id} AND status = 'pending' RETURNING id`;
  return rows.length > 0;
}

function sameTarget(report: Report, next: Report): boolean {
  return (
    report.sessionId === next.sessionId &&
    report.questionSlug === next.questionSlug &&
    (report.answerId ?? "") === (next.answerId ?? "")
  );
}

export const reports = cache(async (): Promise<Report[]> => {
  await touch();
  const sql = await database();
  if (!sql) return readReports();
  const rows = await sql`SELECT id, session_id, question_slug, answer_id, reason, status, created_at
    FROM reports ORDER BY created_at ASC`;
  return rows.flatMap((row) => {
    const report = rowToReport(row);
    return report ? [report] : [];
  });
});

export async function saveReport(report: Report): Promise<"saved" | "exists"> {
  await touch();
  const sql = await database();
  if (!sql) {
    const current = readReports();
    if (current.some((item) => sameTarget(item, report))) return "exists";
    current.push(report);
    writeReports(current);
    return "saved";
  }
  try {
    await sql`INSERT INTO reports (id, session_id, question_slug, answer_id, reason, status, created_at)
      VALUES (
        ${report.id}, ${report.sessionId}, ${report.questionSlug}, ${report.answerId ?? ""},
        ${report.reason}, ${report.status}, ${report.createdAt}
      )`;
    return "saved";
  } catch (error) {
    if (isUniqueViolation(error)) return "exists";
    throw error;
  }
}

export async function allowAnotherReport(sessionIds: string | string[]): Promise<boolean> {
  const set = new Set(Array.isArray(sessionIds) ? sessionIds : [sessionIds]);
  const recent = (await reports()).filter((report) => {
    if (!set.has(report.sessionId)) return false;
    return Date.now() - Date.parse(report.createdAt) < 60 * 60 * 1000;
  });
  return recent.length < REPORTS_PER_HOUR;
}

export async function clearReport(id: string): Promise<boolean> {
  await touch();
  const sql = await database();
  if (!sql) {
    const current = readReports();
    const report = current.find((item) => item.id === id && item.status === "open");
    if (!report) return false;
    report.status = "cleared";
    writeReports(current);
    return true;
  }
  const rows = await sql`UPDATE reports SET status = 'cleared', cleared_at = now()
    WHERE id = ${id} AND status = 'open' RETURNING id`;
  return rows.length > 0;
}

export function usingDatabase(): boolean {
  return databaseConfigured();
}

export { proposalToQuestion };

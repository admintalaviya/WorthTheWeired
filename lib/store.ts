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
  allowSubmission,
  readProposals,
  readReports,
  readVisitorAnswers,
  writeProposals,
  writeReports,
  writeVisitorAnswer,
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
  const rows = await sql`SELECT id, question_slug, session_id, amount, currency, amount_usd, created_at FROM answers`;
  return rows.flatMap((row) => {
    const answer = rowToAnswer(row);
    return answer ? [answer] : [];
  });
});

export async function lookupVisitorAnswer(sessionId: string, slug: string): Promise<Answer | undefined> {
  await touch();
  const sql = await database();
  if (!sql) {
    return readVisitorAnswers().find((answer) => answer.sessionId === sessionId && answer.questionSlug === slug);
  }
  const rows = await sql`SELECT id, question_slug, session_id, amount, currency, amount_usd, created_at FROM answers
    WHERE session_id = ${sessionId} AND question_slug = ${slug} LIMIT 1`;
  return rows[0] ? rowToAnswer(rows[0]) : undefined;
}

export async function saveVisitorAnswer(answer: Answer): Promise<"saved" | "exists"> {
  await touch();
  const sql = await database();
  if (!sql) {
    writeVisitorAnswer(answer);
    return "saved";
  }
  try {
    await sql`INSERT INTO answers (id, question_slug, session_id, amount, currency, amount_usd, created_at)
      VALUES (${answer.id}, ${answer.questionSlug}, ${answer.sessionId}, ${answer.amount}, ${answer.currency}, ${answer.amountUsd}, ${answer.createdAt})`;
    return "saved";
  } catch (error) {
    if (isUniqueViolation(error)) return "exists";
    throw error;
  }
}

export async function allowAnotherTag(sessionId: string): Promise<boolean> {
  await touch();
  const sql = await database();
  if (!sql) return allowSubmission(sessionId);
  const rows = await sql`SELECT count(*)::int AS n FROM answers
    WHERE session_id = ${sessionId} AND created_at > now() - interval '1 hour'`;
  return Number(rows[0]?.n ?? 0) < TAGS_PER_HOUR;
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

export async function allowAnotherProposal(sessionId: string): Promise<boolean> {
  const recent = (await proposals()).filter((proposal) => {
    if (proposal.sessionId !== sessionId) return false;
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

export async function allowAnotherReport(sessionId: string): Promise<boolean> {
  const recent = (await reports()).filter((report) => {
    if (report.sessionId !== sessionId) return false;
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

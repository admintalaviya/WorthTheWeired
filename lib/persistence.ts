import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Answer, Proposal, ProposalStatus, Report, ReportStatus } from "./types";

const filePath = path.join(process.cwd(), "data", "answers.json");

function isVisitorAnswer(value: unknown): value is Answer {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<Answer>;
  return (
    typeof record.id === "string" &&
    typeof record.questionSlug === "string" &&
    typeof record.sessionId === "string" &&
    typeof record.amount === "number" &&
    typeof record.currency === "string" &&
    typeof record.amountUsd === "number" &&
    typeof record.createdAt === "string" &&
    record.source === "visitor" &&
    Number.isFinite(record.amount) &&
    Number.isFinite(record.amountUsd)
  );
}

export function readVisitorAnswers(): Answer[] {
  try {
    const parsed: unknown = JSON.parse(readFileSync(filePath, "utf8"));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isVisitorAnswer);
  } catch {
    return [];
  }
}

export function writeVisitorAnswer(answer: Answer) {
  const answers = readVisitorAnswers();
  answers.push(answer);
  mkdirSync(path.dirname(filePath), { recursive: true });
  const temporary = `${filePath}.tmp`;
  writeFileSync(temporary, JSON.stringify(answers, null, 2));
  renameSync(temporary, filePath);
}

const proposalPath = path.join(process.cwd(), "data", "suggestions.json");

function isStatus(value: unknown): value is ProposalStatus {
  return value === "pending" || value === "approved" || value === "rejected";
}

function isProposal(value: unknown): value is Proposal {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<Proposal>;
  return (
    typeof record.id === "string" &&
    typeof record.sessionId === "string" &&
    (record.type === "name" || record.type === "worth") &&
    typeof record.title === "string" &&
    typeof record.deck === "string" &&
    isStatus(record.status) &&
    typeof record.createdAt === "string"
  );
}

function asProposal(value: unknown): Proposal | undefined {
  if (!isProposal(value)) return undefined;
  const record = value as Proposal;
  return {
    id: record.id,
    sessionId: record.sessionId,
    type: record.type,
    title: record.title,
    deck: record.deck,
    status: record.status,
    slug: record.slug ?? null,
    lot: record.lot ?? null,
    medianUsd: record.medianUsd ?? null,
    sigma: record.sigma ?? null,
    count: record.count ?? null,
    lowUsd: record.lowUsd ?? null,
    highUsd: record.highUsd ?? null,
    createdAt: record.createdAt,
  };
}

export function readProposals(): Proposal[] {
  try {
    const parsed: unknown = JSON.parse(readFileSync(proposalPath, "utf8"));
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item) => {
      const proposal = asProposal(item);
      return proposal ? [proposal] : [];
    });
  } catch {
    return [];
  }
}

export function writeProposals(proposals: Proposal[]) {
  mkdirSync(path.dirname(proposalPath), { recursive: true });
  const temporary = `${proposalPath}.tmp`;
  writeFileSync(temporary, JSON.stringify(proposals, null, 2));
  renameSync(temporary, proposalPath);
}

const reportPath = path.join(process.cwd(), "data", "reports.json");

function isReportStatus(value: unknown): value is ReportStatus {
  return value === "open" || value === "cleared";
}

function isReason(value: unknown): value is Report["reason"] {
  return value === "stuffed" || value === "off" || value === "pull";
}

function asReport(value: unknown): Report | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Partial<Report>;
  if (
    typeof record.id !== "string" ||
    typeof record.sessionId !== "string" ||
    typeof record.questionSlug !== "string" ||
    !isReason(record.reason) ||
    !isReportStatus(record.status) ||
    typeof record.createdAt !== "string"
  ) {
    return undefined;
  }
  return {
    id: record.id,
    sessionId: record.sessionId,
    questionSlug: record.questionSlug,
    answerId: record.answerId ? record.answerId : null,
    reason: record.reason,
    status: record.status,
    createdAt: record.createdAt,
  };
}

export function readReports(): Report[] {
  try {
    const parsed: unknown = JSON.parse(readFileSync(reportPath, "utf8"));
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item) => {
      const report = asReport(item);
      return report ? [report] : [];
    });
  } catch {
    return [];
  }
}

export function writeReports(reports: Report[]) {
  mkdirSync(path.dirname(reportPath), { recursive: true });
  const temporary = `${reportPath}.tmp`;
  writeFileSync(temporary, JSON.stringify(reports, null, 2));
  renameSync(temporary, reportPath);
}

const hits = new Map<string, number[]>();

export function allowSubmission(sessionId: string): boolean {
  const now = Date.now();
  const recent = (hits.get(sessionId) ?? []).filter((stamp) => now - stamp < 60 * 60 * 1000);
  if (recent.length >= 30) {
    hits.set(sessionId, recent);
    return false;
  }
  recent.push(now);
  hits.set(sessionId, recent);
  return true;
}

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { isStampKind } from "./stamps";
import type {
  Answer,
  Follow,
  MagicToken,
  Proposal,
  ProposalStatus,
  Report,
  ReportStatus,
  SessionLink,
  TagStamp,
  User,
} from "./types";

const filePath = path.join(process.cwd(), "data", "answers.json");

function asVisitorAnswer(value: unknown): Answer | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Partial<Answer>;
  if (
    typeof record.id !== "string" ||
    typeof record.questionSlug !== "string" ||
    typeof record.sessionId !== "string" ||
    typeof record.amount !== "number" ||
    typeof record.currency !== "string" ||
    typeof record.amountUsd !== "number" ||
    typeof record.createdAt !== "string" ||
    record.source !== "visitor" ||
    !Number.isFinite(record.amount) ||
    !Number.isFinite(record.amountUsd)
  ) {
    return undefined;
  }
  return {
    id: record.id,
    questionSlug: record.questionSlug,
    sessionId: record.sessionId,
    userId: record.userId ? String(record.userId) : null,
    amount: record.amount,
    currency: record.currency,
    amountUsd: record.amountUsd,
    note: record.note ? String(record.note) : null,
    createdAt: record.createdAt,
    source: "visitor",
  };
}

export function readVisitorAnswers(): Answer[] {
  try {
    const parsed: unknown = JSON.parse(readFileSync(filePath, "utf8"));
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item) => {
      const answer = asVisitorAnswer(item);
      return answer ? [answer] : [];
    });
  } catch {
    return [];
  }
}

export function writeVisitorAnswers(answers: Answer[]) {
  mkdirSync(path.dirname(filePath), { recursive: true });
  const temporary = `${filePath}.tmp`;
  writeFileSync(temporary, JSON.stringify(answers, null, 2));
  renameSync(temporary, filePath);
}

export function writeVisitorAnswer(answer: Answer): "saved" | "exists" {
  const answers = readVisitorAnswers();
  if (
    answers.some(
      (item) => item.sessionId === answer.sessionId && item.questionSlug === answer.questionSlug,
    )
  ) {
    return "exists";
  }
  if (
    answer.userId &&
    answers.some((item) => item.userId === answer.userId && item.questionSlug === answer.questionSlug)
  ) {
    return "exists";
  }
  answers.push(answer);
  writeVisitorAnswers(answers);
  return "saved";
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

const accountsPath = path.join(process.cwd(), "data", "accounts.json");

export type AccountsFile = {
  users: User[];
  tokens: MagicToken[];
  links: SessionLink[];
  follows: Follow[];
};

function asFollow(value: unknown): Follow | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Partial<Follow>;
  if (
    typeof record.followerId !== "string" ||
    typeof record.followingId !== "string" ||
    typeof record.createdAt !== "string"
  ) {
    return undefined;
  }
  return {
    followerId: record.followerId,
    followingId: record.followingId,
    createdAt: record.createdAt,
  };
}

function asUser(value: unknown): User | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Partial<User>;
  if (typeof record.id !== "string" || typeof record.email !== "string" || typeof record.createdAt !== "string") {
    return undefined;
  }
  return {
    id: record.id,
    email: record.email.toLowerCase(),
    handle: record.handle ? String(record.handle).toLowerCase() : null,
    createdAt: record.createdAt,
  };
}

function asToken(value: unknown): MagicToken | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Partial<MagicToken>;
  if (
    typeof record.id !== "string" ||
    typeof record.email !== "string" ||
    typeof record.tokenHash !== "string" ||
    typeof record.expiresAt !== "string" ||
    typeof record.createdAt !== "string"
  ) {
    return undefined;
  }
  return {
    id: record.id,
    email: record.email.toLowerCase(),
    tokenHash: record.tokenHash,
    expiresAt: record.expiresAt,
    usedAt: record.usedAt ? String(record.usedAt) : null,
    createdAt: record.createdAt,
  };
}

function asLink(value: unknown): SessionLink | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Partial<SessionLink>;
  if (typeof record.sessionId !== "string" || typeof record.userId !== "string" || typeof record.createdAt !== "string") {
    return undefined;
  }
  return { sessionId: record.sessionId, userId: record.userId, createdAt: record.createdAt };
}

export function readAccounts(): AccountsFile {
  try {
    const parsed: unknown = JSON.parse(readFileSync(accountsPath, "utf8"));
    if (!parsed || typeof parsed !== "object") return { users: [], tokens: [], links: [], follows: [] };
    const record = parsed as Partial<AccountsFile>;
    return {
      users: Array.isArray(record.users) ? record.users.flatMap((item) => {
        const user = asUser(item);
        return user ? [user] : [];
      }) : [],
      tokens: Array.isArray(record.tokens) ? record.tokens.flatMap((item) => {
        const token = asToken(item);
        return token ? [token] : [];
      }) : [],
      links: Array.isArray(record.links) ? record.links.flatMap((item) => {
        const link = asLink(item);
        return link ? [link] : [];
      }) : [],
      follows: Array.isArray(record.follows) ? record.follows.flatMap((item) => {
        const follow = asFollow(item);
        return follow ? [follow] : [];
      }) : [],
    };
  } catch {
    return { users: [], tokens: [], links: [], follows: [] };
  }
}

export function writeAccounts(file: AccountsFile) {
  mkdirSync(path.dirname(accountsPath), { recursive: true });
  const temporary = `${accountsPath}.tmp`;
  writeFileSync(temporary, JSON.stringify(file, null, 2));
  renameSync(temporary, accountsPath);
}

const stampPath = path.join(process.cwd(), "data", "stamps.json");

function asStamp(value: unknown): TagStamp | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Partial<TagStamp>;
  if (
    typeof record.id !== "string" ||
    typeof record.answerId !== "string" ||
    typeof record.sessionId !== "string" ||
    typeof record.stamp !== "string" ||
    !isStampKind(record.stamp) ||
    typeof record.createdAt !== "string"
  ) {
    return undefined;
  }
  return {
    id: record.id,
    answerId: record.answerId,
    sessionId: record.sessionId,
    userId: record.userId ? String(record.userId) : null,
    stamp: record.stamp,
    createdAt: record.createdAt,
  };
}

export function readStamps(): TagStamp[] {
  try {
    const parsed: unknown = JSON.parse(readFileSync(stampPath, "utf8"));
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item) => {
      const stamp = asStamp(item);
      return stamp ? [stamp] : [];
    });
  } catch {
    return [];
  }
}

export function writeStamps(stamps: TagStamp[]) {
  mkdirSync(path.dirname(stampPath), { recursive: true });
  const temporary = `${stampPath}.tmp`;
  writeFileSync(temporary, JSON.stringify(stamps, null, 2));
  renameSync(temporary, stampPath);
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

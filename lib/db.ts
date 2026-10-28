import { neon, type NeonDbError, type NeonQueryFunction } from "@neondatabase/serverless";
import { readAccounts, readProposals, readReports, readStamps, readVisitorAnswers } from "./persistence";
import type {
  Answer,
  Proposal,
  ProposalStatus,
  Question,
  QuestionType,
  Report,
  ReportStatus,
  StampKind,
  TagStamp,
  User,
} from "./types";

type Sql = NeonQueryFunction<false, false>;
type Row = Record<string, unknown>;

let client: Sql | null = null;
let ready: Promise<void> | null = null;

export function databaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export async function database(): Promise<Sql | null> {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return null;
  if (!client) client = neon(url);
  if (!ready) {
    const current = client;
    ready = ensure(current).catch((error: unknown) => {
      ready = null;
      client = null;
      throw error;
    });
  }
  await ready;
  return client;
}

async function ensure(sql: Sql) {
  await sql`CREATE TABLE IF NOT EXISTS answers (
    id text PRIMARY KEY,
    question_slug text NOT NULL,
    session_id text NOT NULL,
    user_id text,
    amount double precision NOT NULL,
    currency text NOT NULL,
    amount_usd double precision NOT NULL,
    note text,
    created_at timestamptz NOT NULL
  )`;
  await sql`ALTER TABLE answers ADD COLUMN IF NOT EXISTS user_id text`;
  await sql`ALTER TABLE answers ADD COLUMN IF NOT EXISTS note text`;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS answers_session_lot ON answers (session_id, question_slug)`;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS answers_user_lot ON answers (user_id, question_slug) WHERE user_id IS NOT NULL`;
  await sql`CREATE INDEX IF NOT EXISTS answers_session_time ON answers (session_id, created_at)`;
  await sql`CREATE TABLE IF NOT EXISTS tag_stamps (
    id text PRIMARY KEY,
    answer_id text NOT NULL,
    session_id text NOT NULL,
    user_id text,
    stamp text NOT NULL,
    created_at timestamptz NOT NULL
  )`;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS tag_stamps_session ON tag_stamps (session_id, answer_id)`;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS tag_stamps_user ON tag_stamps (user_id, answer_id) WHERE user_id IS NOT NULL`;
  await sql`CREATE INDEX IF NOT EXISTS tag_stamps_answer ON tag_stamps (answer_id)`;
  await sql`CREATE TABLE IF NOT EXISTS suggestions (
    id text PRIMARY KEY,
    session_id text NOT NULL,
    type text NOT NULL,
    title text NOT NULL,
    deck text NOT NULL,
    status text NOT NULL,
    slug text,
    lot text,
    median_usd double precision,
    sigma double precision,
    opening_count integer,
    low_usd double precision,
    high_usd double precision,
    created_at timestamptz NOT NULL,
    reviewed_at timestamptz
  )`;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS suggestions_slug ON suggestions (slug) WHERE slug IS NOT NULL`;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS suggestions_lot ON suggestions (lot) WHERE lot IS NOT NULL`;
  await sql`CREATE TABLE IF NOT EXISTS reports (
    id text PRIMARY KEY,
    session_id text NOT NULL,
    question_slug text NOT NULL,
    answer_id text NOT NULL DEFAULT '',
    reason text NOT NULL,
    status text NOT NULL,
    created_at timestamptz NOT NULL,
    cleared_at timestamptz
  )`;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS reports_once ON reports (session_id, question_slug, answer_id)`;
  await sql`CREATE TABLE IF NOT EXISTS users (
    id text PRIMARY KEY,
    email text NOT NULL UNIQUE,
    handle text UNIQUE,
    created_at timestamptz NOT NULL
  )`;
  await sql`CREATE TABLE IF NOT EXISTS magic_tokens (
    id text PRIMARY KEY,
    email text NOT NULL,
    token_hash text NOT NULL UNIQUE,
    expires_at timestamptz NOT NULL,
    used_at timestamptz,
    created_at timestamptz NOT NULL
  )`;
  await sql`CREATE TABLE IF NOT EXISTS session_users (
    session_id text PRIMARY KEY,
    user_id text NOT NULL REFERENCES users(id),
    created_at timestamptz NOT NULL
  )`;
  await sql`CREATE INDEX IF NOT EXISTS session_users_user ON session_users (user_id)`;
  await sql`CREATE TABLE IF NOT EXISTS follows (
    follower_id text NOT NULL REFERENCES users(id),
    following_id text NOT NULL REFERENCES users(id),
    created_at timestamptz NOT NULL,
    PRIMARY KEY (follower_id, following_id)
  )`;
  await sql`CREATE INDEX IF NOT EXISTS follows_following ON follows (following_id)`;

  for (const answer of readVisitorAnswers()) {
    await sql`INSERT INTO answers (id, question_slug, session_id, user_id, amount, currency, amount_usd, note, created_at)
      VALUES (${answer.id}, ${answer.questionSlug}, ${answer.sessionId}, ${answer.userId}, ${answer.amount}, ${answer.currency}, ${answer.amountUsd}, ${answer.note}, ${answer.createdAt})
      ON CONFLICT DO NOTHING`;
  }
  for (const stamp of readStamps()) {
    await sql`INSERT INTO tag_stamps (id, answer_id, session_id, user_id, stamp, created_at)
      VALUES (${stamp.id}, ${stamp.answerId}, ${stamp.sessionId}, ${stamp.userId}, ${stamp.stamp}, ${stamp.createdAt})
      ON CONFLICT DO NOTHING`;
  }
  for (const proposal of readProposals()) {
    await sql`INSERT INTO suggestions (
      id, session_id, type, title, deck, status, slug, lot, median_usd, sigma, opening_count, low_usd, high_usd, created_at
    ) VALUES (
      ${proposal.id}, ${proposal.sessionId}, ${proposal.type}, ${proposal.title}, ${proposal.deck}, ${proposal.status},
      ${proposal.slug}, ${proposal.lot}, ${proposal.medianUsd}, ${proposal.sigma}, ${proposal.count}, ${proposal.lowUsd},
      ${proposal.highUsd}, ${proposal.createdAt}
    ) ON CONFLICT DO NOTHING`;
  }
  for (const report of readReports()) {
    await sql`INSERT INTO reports (id, session_id, question_slug, answer_id, reason, status, created_at)
      VALUES (
        ${report.id}, ${report.sessionId}, ${report.questionSlug}, ${report.answerId ?? ""},
        ${report.reason}, ${report.status}, ${report.createdAt}
      ) ON CONFLICT DO NOTHING`;
  }
  const accounts = readAccounts();
  for (const user of accounts.users) {
    await sql`INSERT INTO users (id, email, handle, created_at)
      VALUES (${user.id}, ${user.email}, ${user.handle}, ${user.createdAt})
      ON CONFLICT DO NOTHING`;
  }
  for (const link of accounts.links) {
    await sql`INSERT INTO session_users (session_id, user_id, created_at)
      VALUES (${link.sessionId}, ${link.userId}, ${link.createdAt})
      ON CONFLICT DO NOTHING`;
  }
  for (const follow of accounts.follows) {
    await sql`INSERT INTO follows (follower_id, following_id, created_at)
      VALUES (${follow.followerId}, ${follow.followingId}, ${follow.createdAt})
      ON CONFLICT DO NOTHING`;
  }
}

export function rowToUser(row: Row): User | undefined {
  if (!text(row, "id") || !text(row, "email")) return undefined;
  return {
    id: text(row, "id"),
    email: text(row, "email").toLowerCase(),
    handle: maybeText(row, "handle"),
    createdAt: stamp(row.created_at),
  };
}

export function isUniqueViolation(error: unknown): boolean {
  return error instanceof Error && (error as NeonDbError).code === "23505";
}

function text(row: Row, key: string): string {
  return String(row[key] ?? "");
}

function maybeText(row: Row, key: string): string | null {
  const value = row[key];
  if (value === null || value === undefined || value === "") return null;
  return String(value);
}

function num(row: Row, key: string): number {
  return Number(row[key]);
}

function maybeNum(row: Row, key: string): number | null {
  const value = row[key];
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function stamp(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return String(value ?? "");
}

function isType(value: string): value is QuestionType {
  return value === "name" || value === "worth";
}

function isReportStatus(value: string): value is ReportStatus {
  return value === "open" || value === "cleared";
}

function isReason(value: string): value is Report["reason"] {
  return value === "stuffed" || value === "off" || value === "pull";
}

function isStatus(value: string): value is ProposalStatus {
  return value === "pending" || value === "approved" || value === "rejected";
}

export function rowToAnswer(row: Row): Answer | undefined {
  const currency = text(row, "currency");
  if (!text(row, "id") || !currency) return undefined;
  return {
    id: text(row, "id"),
    questionSlug: text(row, "question_slug"),
    sessionId: text(row, "session_id"),
    userId: maybeText(row, "user_id"),
    amount: num(row, "amount"),
    currency,
    amountUsd: num(row, "amount_usd"),
    note: maybeText(row, "note"),
    createdAt: stamp(row.created_at),
    source: "visitor",
  };
}

function isStamp(value: string): value is StampKind {
  return value === "wild" || value === "same" || value === "light" || value === "heavy";
}

export function rowToStamp(row: Row): TagStamp | undefined {
  const kind = text(row, "stamp");
  if (!text(row, "id") || !isStamp(kind)) return undefined;
  return {
    id: text(row, "id"),
    answerId: text(row, "answer_id"),
    sessionId: text(row, "session_id"),
    userId: maybeText(row, "user_id"),
    stamp: kind,
    createdAt: stamp(row.created_at),
  };
}

export function rowToProposal(row: Row): Proposal | undefined {
  const type = text(row, "type");
  const status = text(row, "status");
  if (!isType(type) || !isStatus(status) || !text(row, "id")) return undefined;
  return {
    id: text(row, "id"),
    sessionId: text(row, "session_id"),
    type,
    title: text(row, "title"),
    deck: text(row, "deck"),
    status,
    slug: maybeText(row, "slug"),
    lot: maybeText(row, "lot"),
    medianUsd: maybeNum(row, "median_usd"),
    sigma: maybeNum(row, "sigma"),
    count: maybeNum(row, "opening_count"),
    lowUsd: maybeNum(row, "low_usd"),
    highUsd: maybeNum(row, "high_usd"),
    createdAt: stamp(row.created_at),
  };
}

export function rowToReport(row: Row): Report | undefined {
  const reason = text(row, "reason");
  const status = text(row, "status");
  const answerId = text(row, "answer_id");
  if (!isReason(reason) || !isReportStatus(status) || !text(row, "id")) return undefined;
  return {
    id: text(row, "id"),
    sessionId: text(row, "session_id"),
    questionSlug: text(row, "question_slug"),
    answerId: answerId || null,
    reason,
    status,
    createdAt: stamp(row.created_at),
  };
}

export function proposalToQuestion(proposal: Proposal): Question | undefined {
  if (proposal.status !== "approved" || !proposal.slug || !proposal.lot) return undefined;
  if (
    proposal.medianUsd === null ||
    proposal.sigma === null ||
    proposal.count === null ||
    proposal.lowUsd === null ||
    proposal.highUsd === null
  ) {
    return undefined;
  }
  return {
    slug: proposal.slug,
    lot: proposal.lot,
    type: proposal.type,
    title: proposal.title,
    deck: proposal.deck,
    medianUsd: proposal.medianUsd,
    sigma: proposal.sigma,
    count: proposal.count,
    lowUsd: proposal.lowUsd,
    highUsd: proposal.highUsd,
  };
}

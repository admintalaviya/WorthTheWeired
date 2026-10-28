export type QuestionType = "name" | "worth";

export type Question = {
  slug: string;
  lot: string;
  type: QuestionType;
  title: string;
  deck: string;
  medianUsd: number;
  sigma: number;
  count: number;
  lowUsd: number;
  highUsd: number;
};

export type Answer = {
  id: string;
  questionSlug: string;
  sessionId: string;
  /** Set when the tagger was signed in. Enforces one tag per account per lot. */
  userId: string | null;
  amount: number;
  currency: string;
  amountUsd: number;
  /** Optional one-line why they named this price. Not a comment thread. */
  note: string | null;
  createdAt: string;
  source: "starter" | "visitor";
};

export type StampKind = "wild" | "same" | "light" | "heavy";

export type TagStamp = {
  id: string;
  answerId: string;
  sessionId: string;
  userId: string | null;
  stamp: StampKind;
  createdAt: string;
};

export type ProposalStatus = "pending" | "approved" | "rejected";

export type Proposal = {
  id: string;
  sessionId: string;
  type: QuestionType;
  title: string;
  deck: string;
  status: ProposalStatus;
  slug: string | null;
  lot: string | null;
  medianUsd: number | null;
  sigma: number | null;
  count: number | null;
  lowUsd: number | null;
  highUsd: number | null;
  createdAt: string;
};

export type User = {
  id: string;
  email: string;
  handle: string | null;
  createdAt: string;
};

export type MagicToken = {
  id: string;
  email: string;
  tokenHash: string;
  expiresAt: string;
  usedAt: string | null;
  createdAt: string;
};

export type SessionLink = {
  sessionId: string;
  userId: string;
  createdAt: string;
};

export type Follow = {
  followerId: string;
  followingId: string;
  createdAt: string;
};

export type ReportStatus = "open" | "cleared";

export type Report = {
  id: string;
  sessionId: string;
  questionSlug: string;
  answerId: string | null;
  reason: "stuffed" | "off" | "pull";
  status: ReportStatus;
  createdAt: string;
};

export type Summary = {
  count: number;
  starterCount: number;
  visitorCount: number;
  medianUsd: number;
  averageUsd: number;
  lowUsd: number;
  highUsd: number;
  amountsUsd: number[];
};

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
  amount: number;
  currency: string;
  amountUsd: number;
  createdAt: string;
  source: "starter" | "visitor";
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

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

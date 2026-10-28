import { MAX_USD, MIN_USD } from "./currency";
import { generateAmounts } from "./distribution";
import { questions } from "./questions";
import type { Answer, Question } from "./types";

export function openingAnswers(question: Question, seed: number): Answer[] {
  const amounts = generateAmounts({
    seed,
    count: question.count,
    median: question.medianUsd,
    sigma: question.sigma,
    low: question.lowUsd,
    high: question.highUsd,
    min: MIN_USD,
    max: MAX_USD,
  });
  return amounts.map((amountUsd, index) => ({
    id: `starter-${question.slug}-${index}`,
    questionSlug: question.slug,
    sessionId: "starter",
    userId: null,
    amount: amountUsd,
    currency: "USD",
    amountUsd,
    note: null,
    createdAt: "2026-10-01T00:00:00.000Z",
    source: "starter" as const,
  }));
}

function buildStarter(): Answer[] {
  return questions.flatMap((question, questionIndex) => openingAnswers(question, 17000 + questionIndex * 97));
}

export const starterCatalog: Answer[] = buildStarter();

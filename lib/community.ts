import { readVisitorAnswers } from "./persistence";
import { starterCatalog } from "./starter";
import { average, median } from "./stats";
import type { Answer, Summary } from "./types";

function forQuestion(slug: string): Answer[] {
  return [
    ...starterCatalog.filter((answer) => answer.questionSlug === slug),
    ...readVisitorAnswers().filter((answer) => answer.questionSlug === slug),
  ];
}

export function summarize(slug: string): Summary {
  const answers = forQuestion(slug);
  const amountsUsd = answers.map((answer) => answer.amountUsd);
  return {
    count: answers.length,
    starterCount: answers.filter((answer) => answer.source === "starter").length,
    visitorCount: answers.filter((answer) => answer.source === "visitor").length,
    medianUsd: median(amountsUsd),
    averageUsd: average(amountsUsd),
    lowUsd: amountsUsd.length ? Math.min(...amountsUsd) : 0,
    highUsd: amountsUsd.length ? Math.max(...amountsUsd) : 0,
    amountsUsd,
  };
}

export function findVisitorAnswer(sessionId: string, slug: string): Answer | undefined {
  return readVisitorAnswers().find((answer) => answer.sessionId === sessionId && answer.questionSlug === slug);
}

export function findVisitorById(id: string): Answer | undefined {
  return readVisitorAnswers().find((answer) => answer.id === id);
}

export function answeredSlugs(sessionId: string): Set<string> {
  return new Set(
    readVisitorAnswers().filter((answer) => answer.sessionId === sessionId).map((answer) => answer.questionSlug),
  );
}

export function challengeTarget(id: string, slug: string, viewerSession: string): Answer | undefined {
  if (!id) return undefined;
  const answer = findVisitorById(id);
  if (!answer || answer.questionSlug !== slug || answer.sessionId === viewerSession) return undefined;
  return answer;
}

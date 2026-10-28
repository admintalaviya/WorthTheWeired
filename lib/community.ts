import { findQuestion } from "./catalog";
import { lotSeed } from "./lots";
import { questions } from "./questions";
import { openingAnswers, starterCatalog } from "./starter";
import { visitorAnswers } from "./store";
import { average, median } from "./stats";
import type { Answer, Question, Summary } from "./types";

function startersFor(question: Question): Answer[] {
  const index = questions.findIndex((item) => item.slug === question.slug);
  if (index >= 0) return starterCatalog.filter((answer) => answer.questionSlug === question.slug);
  return openingAnswers(question, lotSeed(question.slug));
}

async function forQuestion(slug: string): Promise<Answer[]> {
  const question = await findQuestion(slug);
  const visitors = (await visitorAnswers()).filter((answer) => answer.questionSlug === slug);
  return [...(question ? startersFor(question) : []), ...visitors];
}

export async function summarize(slug: string): Promise<Summary> {
  const answers = await forQuestion(slug);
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

export async function findVisitorAnswer(sessionId: string, slug: string): Promise<Answer | undefined> {
  return (await visitorAnswers()).find((answer) => answer.sessionId === sessionId && answer.questionSlug === slug);
}

export async function findVisitorById(id: string): Promise<Answer | undefined> {
  return (await visitorAnswers()).find((answer) => answer.id === id);
}

export async function answeredSlugs(sessionId: string): Promise<Set<string>> {
  return new Set(
    (await visitorAnswers())
      .filter((answer) => answer.sessionId === sessionId)
      .map((answer) => answer.questionSlug),
  );
}

export async function challengeTarget(id: string, slug: string, viewerSession: string): Promise<Answer | undefined> {
  if (!id) return undefined;
  const answer = await findVisitorById(id);
  if (!answer || answer.questionSlug !== slug || answer.sessionId === viewerSession) return undefined;
  return answer;
}

/** Visitor tags stamped in the last day for a slug. */
export async function recentVisitorCount(slug: string, withinMs = 24 * 60 * 60 * 1000): Promise<number> {
  const cutoff = Date.now() - withinMs;
  return (await visitorAnswers()).filter((answer) => {
    if (answer.questionSlug !== slug) return false;
    return Date.parse(answer.createdAt) >= cutoff;
  }).length;
}

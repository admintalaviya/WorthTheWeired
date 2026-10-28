import { findQuestion } from "./catalog";
import { ownsSession } from "./sessions";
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

function asSessions(sessionIds: string | string[]): string[] {
  return Array.isArray(sessionIds) ? sessionIds : [sessionIds];
}

/** Oldest visitor tag for this person on the lot (across linked sessions / account when signed in). */
export async function findVisitorAnswer(
  sessionIds: string | string[],
  slug: string,
  userId?: string | null,
): Promise<Answer | undefined> {
  const set = new Set(asSessions(sessionIds));
  const matches = (await visitorAnswers())
    .filter((answer) => {
      if (answer.questionSlug !== slug) return false;
      if (userId && answer.userId === userId) return true;
      return set.has(answer.sessionId);
    })
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return matches[0];
}

export async function findVisitorById(id: string): Promise<Answer | undefined> {
  return (await visitorAnswers()).find((answer) => answer.id === id);
}

export async function answeredSlugs(sessionIds: string | string[]): Promise<Set<string>> {
  const set = new Set(asSessions(sessionIds));
  return new Set(
    (await visitorAnswers())
      .filter((answer) => set.has(answer.sessionId))
      .map((answer) => answer.questionSlug),
  );
}

export async function challengeTarget(
  id: string,
  slug: string,
  viewerSessions: string | string[],
  viewerUserId?: string | null,
): Promise<Answer | undefined> {
  if (!id) return undefined;
  const answer = await findVisitorById(id);
  if (!answer || answer.questionSlug !== slug) return undefined;
  if (ownsSession(asSessions(viewerSessions), answer.sessionId)) return undefined;
  if (viewerUserId && answer.userId === viewerUserId) return undefined;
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

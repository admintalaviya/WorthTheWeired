import type { Question, QuestionType } from "./types";

export function nextLot(
  catalog: readonly Question[],
  answered: ReadonlySet<string>,
  currentSlug: string,
): Question | undefined {
  if (catalog.length === 0) return undefined;
  const start = catalog.findIndex((question) => question.slug === currentSlug);
  const origin = start < 0 ? 0 : start;
  for (let step = 1; step <= catalog.length; step += 1) {
    const question = catalog[(origin + step) % catalog.length];
    if (!answered.has(question.slug)) return question;
  }
  return undefined;
}

/** More unanswered lots in the same pile — keeps the streak going. */
export function moreInPile(
  catalog: readonly Question[],
  answered: ReadonlySet<string>,
  type: QuestionType,
  excludeSlug: string,
  limit = 3,
): Question[] {
  const found: Question[] = [];
  for (const question of catalog) {
    if (question.slug === excludeSlug) continue;
    if (question.type !== type) continue;
    if (answered.has(question.slug)) continue;
    found.push(question);
    if (found.length >= limit) break;
  }
  return found;
}

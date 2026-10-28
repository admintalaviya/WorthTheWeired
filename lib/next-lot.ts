import type { Question } from "./types";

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

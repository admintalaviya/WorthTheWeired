import { cache } from "react";
import { questions } from "./questions";
import { proposalToQuestion, proposals } from "./store";
import type { Question } from "./types";

export const boardQuestions = cache(async (): Promise<Question[]> => {
  const approved = (await proposals()).flatMap((proposal) => {
    const question = proposalToQuestion(proposal);
    return question ? [question] : [];
  });
  const known = new Set(questions.map((question) => question.slug));
  return [...questions, ...approved.filter((question) => !known.has(question.slug))];
});

export async function findQuestion(slug: string): Promise<Question | undefined> {
  return (await boardQuestions()).find((question) => question.slug === slug);
}

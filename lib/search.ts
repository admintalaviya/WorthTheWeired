import type { Question } from "./types";

export function normalizeQuery(raw: string): string {
  return raw.trim().toLowerCase().replace(/[-_/]+/g, " ").replace(/\s+/g, " ");
}

function lotKey(value: string): string {
  const digits = value.replace(/^lot\s*/, "").replace(/^0+/, "");
  return digits || "0";
}

function isLotQuery(query: string): boolean {
  return /^lot\s*\d+$/.test(query) || /^\d+$/.test(query);
}

function termHits(hay: string, term: string): boolean {
  if (term.length < 2) {
    return new RegExp(`(?:^|\\s)${escapeRegExp(term)}(?:\\s|$)`).test(hay);
  }
  return hay.includes(term);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function questionMatches(question: Question, raw: string): boolean {
  const query = normalizeQuery(raw);
  if (!query) return true;
  const hay = `${question.title} ${question.deck} ${question.slug.replace(/-/g, " ")}`.toLowerCase();
  if (isLotQuery(query)) {
    const sameLot = lotKey(query) === lotKey(question.lot);
    if (query.startsWith("lot")) return sameLot;
    return sameLot || hay.includes(query);
  }
  return query.split(" ").every((term) => termHits(hay, term));
}

export function filterQuestions(questions: readonly Question[], raw: string): Question[] {
  return questions.filter((question) => questionMatches(question, raw));
}

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Answer } from "./types";

const filePath = path.join(process.cwd(), "data", "answers.json");

function isVisitorAnswer(value: unknown): value is Answer {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<Answer>;
  return (
    typeof record.id === "string" &&
    typeof record.questionSlug === "string" &&
    typeof record.sessionId === "string" &&
    typeof record.amount === "number" &&
    typeof record.currency === "string" &&
    typeof record.amountUsd === "number" &&
    typeof record.createdAt === "string" &&
    record.source === "visitor" &&
    Number.isFinite(record.amount) &&
    Number.isFinite(record.amountUsd)
  );
}

export function readVisitorAnswers(): Answer[] {
  try {
    const parsed: unknown = JSON.parse(readFileSync(filePath, "utf8"));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isVisitorAnswer);
  } catch {
    return [];
  }
}

export function writeVisitorAnswer(answer: Answer) {
  const answers = readVisitorAnswers();
  answers.push(answer);
  mkdirSync(path.dirname(filePath), { recursive: true });
  const temporary = `${filePath}.tmp`;
  writeFileSync(temporary, JSON.stringify(answers, null, 2));
  renameSync(temporary, filePath);
}

const hits = new Map<string, number[]>();

export function allowSubmission(sessionId: string): boolean {
  const now = Date.now();
  const recent = (hits.get(sessionId) ?? []).filter((stamp) => now - stamp < 60 * 60 * 1000);
  if (recent.length >= 30) {
    hits.set(sessionId, recent);
    return false;
  }
  recent.push(now);
  hits.set(sessionId, recent);
  return true;
}

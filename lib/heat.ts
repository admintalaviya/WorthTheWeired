import type { Question, Summary } from "./types";

export type HeatRow = {
  question: Question;
  summary: Summary;
  recentVisitors: number;
  score: number;
};

export function heatScore(visitorCount: number, recentVisitors: number, medianUsd: number, highUsd: number): number {
  const spread = medianUsd > 0 && highUsd / medianUsd >= 8 ? 5 : 0;
  return recentVisitors * 10 + visitorCount * 2 + spread;
}

export function byHeat(rows: HeatRow[]): HeatRow[] {
  return [...rows].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.question.lot.localeCompare(b.question.lot);
  });
}

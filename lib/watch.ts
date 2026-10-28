import type { Answer } from "./types";

export type BurstFlag = {
  kind: "burst";
  sessionId: string;
  count: number;
  windowMinutes: number;
};

export type IdenticalFlag = {
  kind: "identical";
  questionSlug: string;
  amountUsd: number;
  count: number;
  sessionCount: number;
};

export type WatchFlag = BurstFlag | IdenticalFlag;

const BURST_WINDOW_MS = 10 * 60 * 1000;
const BURST_MIN = 8;
const IDENTICAL_WINDOW_MS = 60 * 60 * 1000;
const IDENTICAL_MIN = 5;
const AMOUNT_BUCKET = 0.01;

function bucketUsd(amountUsd: number): number {
  return Math.round(amountUsd / AMOUNT_BUCKET) * AMOUNT_BUCKET;
}

/** Sessions that stamped many visitor tags in a short window. */
export function burstFlags(answers: Answer[], now = Date.now()): BurstFlag[] {
  const cutoff = now - BURST_WINDOW_MS;
  const bySession = new Map<string, number>();
  for (const answer of answers) {
    if (answer.source !== "visitor") continue;
    if (Date.parse(answer.createdAt) < cutoff) continue;
    bySession.set(answer.sessionId, (bySession.get(answer.sessionId) ?? 0) + 1);
  }
  return [...bySession.entries()]
    .filter(([, count]) => count >= BURST_MIN)
    .map(([sessionId, count]) => ({
      kind: "burst" as const,
      sessionId,
      count,
      windowMinutes: BURST_WINDOW_MS / 60_000,
    }))
    .sort((a, b) => b.count - a.count);
}

/** Same rounded USD amount on one lot from many sessions in the last hour. */
export function identicalFlags(answers: Answer[], now = Date.now()): IdenticalFlag[] {
  const cutoff = now - IDENTICAL_WINDOW_MS;
  const groups = new Map<string, { questionSlug: string; amountUsd: number; sessions: Set<string>; count: number }>();
  for (const answer of answers) {
    if (answer.source !== "visitor") continue;
    if (Date.parse(answer.createdAt) < cutoff) continue;
    const amountUsd = bucketUsd(answer.amountUsd);
    const key = `${answer.questionSlug}|${amountUsd}`;
    const group = groups.get(key) ?? {
      questionSlug: answer.questionSlug,
      amountUsd,
      sessions: new Set<string>(),
      count: 0,
    };
    group.sessions.add(answer.sessionId);
    group.count += 1;
    groups.set(key, group);
  }
  return [...groups.values()]
    .filter((group) => group.sessions.size >= IDENTICAL_MIN)
    .map((group) => ({
      kind: "identical" as const,
      questionSlug: group.questionSlug,
      amountUsd: group.amountUsd,
      count: group.count,
      sessionCount: group.sessions.size,
    }))
    .sort((a, b) => b.sessionCount - a.sessionCount);
}

export function watchFlags(answers: Answer[], now = Date.now()): WatchFlag[] {
  return [...burstFlags(answers, now), ...identicalFlags(answers, now)];
}

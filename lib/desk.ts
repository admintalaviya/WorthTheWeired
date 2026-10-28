import { timingSafeEqual } from "node:crypto";

export function deskSecret(): string {
  return process.env.REVIEW_SECRET?.trim() ?? "";
}

export function keysMatch(offered: string, secret: string): boolean {
  if (!offered || !secret) return false;
  const left = Buffer.from(offered);
  const right = Buffer.from(secret);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

import type { StampKind } from "./types";

export const STAMP_KINDS: StampKind[] = ["wild", "same", "light", "heavy"];

export const STAMP_LABEL: Record<StampKind, string> = {
  wild: "Wild",
  same: "Same",
  light: "Too light",
  heavy: "Too heavy",
};

export function isStampKind(value: string): value is StampKind {
  return (STAMP_KINDS as string[]).includes(value);
}

const NOTE_MAX = 120;

/** Plain one-liner for a tag. Empty clears. */
export function formatNote(raw: string): { ok: true; note: string | null } | { ok: false; error: string } {
  const note = raw.replace(/\s+/g, " ").trim();
  if (!note) return { ok: true, note: null };
  if (note.length > NOTE_MAX) return { ok: false, error: `Keep it under ${NOTE_MAX} characters.` };
  if (/https?:\/\//i.test(note) || /www\./i.test(note)) {
    return { ok: false, error: "No links on the tag. One plain line." };
  }
  return { ok: true, note };
}

export function noteMax(): number {
  return NOTE_MAX;
}

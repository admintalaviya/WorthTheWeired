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

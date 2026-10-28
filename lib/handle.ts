const HANDLE = /^[a-z][a-z0-9_]{2,19}$/;

export function normalizeHandle(raw: string): string {
  return raw.trim().toLowerCase();
}

export function formatHandle(raw: string): { ok: true; handle: string } | { ok: false; error: string } {
  const handle = normalizeHandle(raw);
  if (!handle) return { ok: false, error: "Pick a handle." };
  if (!HANDLE.test(handle)) {
    return {
      ok: false,
      error: "A handle is 3–20 characters: starts with a letter, then letters, numbers, or _.",
    };
  }
  const blocked = new Set(["admin", "review", "desk", "explore", "propose", "account", "api", "null", "undefined"]);
  if (blocked.has(handle)) return { ok: false, error: "That handle is reserved." };
  return { ok: true, handle };
}

export function sessionSet(sessions: string[]): Set<string> {
  return new Set(sessions);
}

export function ownsSession(sessions: string[] | Set<string>, sessionId: string): boolean {
  const set = sessions instanceof Set ? sessions : new Set(sessions);
  return set.has(sessionId);
}

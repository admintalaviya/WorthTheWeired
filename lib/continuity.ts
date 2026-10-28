import { cache } from "react";
import { findUserBySession, sessionIdsForUser } from "./accounts";
import { currentUser } from "./auth";
import { sessionId } from "./session";

export { ownsSession, sessionSet } from "./sessions";

/** Sessions that count as “this person” on the desk: the current browser, plus every linked session when signed in. */
export const deskSessions = cache(async (): Promise<string[]> => {
  const sid = await sessionId();
  const user = await currentUser();
  if (!user) return sid === "anonymous" ? [sid] : [sid];

  const linked = await sessionIdsForUser(user.id);
  const set = new Set<string>(linked);
  if (sid !== "anonymous") set.add(sid);
  return [...set];
});

/** Resolve the account for a session that authored a tag or proposal (for print mail, Named by, etc.). */
export async function authorForSession(sessionId: string) {
  return findUserBySession(sessionId);
}

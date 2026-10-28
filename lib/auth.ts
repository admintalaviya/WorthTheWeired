import { cookies } from "next/headers";
import { cache } from "react";
import { findUserById, findUserBySession } from "./accounts";
import { sessionId } from "./session";
import type { User } from "./types";

export const USER_COOKIE = "wtw_uid";
const MAX_AGE = 60 * 60 * 24 * 400;

export async function setUserCookie(userId: string) {
  const jar = await cookies();
  jar.set(USER_COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearUserCookie() {
  const jar = await cookies();
  jar.delete(USER_COOKIE);
}

export const currentUser = cache(async (): Promise<User | undefined> => {
  const jar = await cookies();
  const fromCookie = jar.get(USER_COOKIE)?.value;
  if (fromCookie) {
    const user = await findUserById(fromCookie);
    if (user) return user;
  }
  const sid = await sessionId();
  return findUserBySession(sid);
});

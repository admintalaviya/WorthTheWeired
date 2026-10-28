import { NextResponse, type NextRequest } from "next/server";
import { consumeMagicToken, ensureUser, linkSession } from "@/lib/accounts";
import { USER_COOKIE } from "@/lib/auth";
import { claimSessionAnswers } from "@/lib/store";

const MAX_AGE = 60 * 60 * 24 * 400;

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const token = url.searchParams.get("token");
  const fail = (message: string) => {
    const target = new URL("/account", url.origin);
    target.searchParams.set("error", message);
    return NextResponse.redirect(target);
  };

  if (!token) return fail("Missing link.");

  const consumed = await consumeMagicToken(token);
  if ("error" in consumed) return fail(consumed.error);

  const user = await ensureUser(consumed.email);
  if ("error" in user) return fail(user.error);

  const sid = request.cookies.get("wtw_sid")?.value;
  if (sid) {
    await linkSession(sid, user.id);
    await claimSessionAnswers(sid, user.id);
  }

  const response = NextResponse.redirect(new URL("/account", url.origin));
  response.cookies.set(USER_COOKIE, user.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
  return response;
}

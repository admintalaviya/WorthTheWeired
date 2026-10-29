import type { Metadata } from "next";
import Link from "next/link";
import { sessionIdsForUser } from "@/lib/accounts";
import { currentUser } from "@/lib/auth";
import { boardQuestions } from "@/lib/catalog";
import { formatMoney, fromUsd } from "@/lib/currency";
import { followingUsers } from "@/lib/follows";
import { comparisonRates } from "@/lib/rates";
import { currentCurrency } from "@/lib/session";
import { visitorAnswers } from "@/lib/store";

export const metadata: Metadata = {
  title: "Digest",
  description: "Recent tags from handles you follow. No comments. Just prices.",
  robots: { index: false, follow: false },
};

export default async function DigestPage() {
  const user = await currentUser();
  if (!user) {
    return (
      <article className="account-page">
        <p className="eyebrow">Followed tags</p>
        <h1>Digest</h1>
        <p className="lede">
          Sign in and follow handles to see their new tags here. Naming a price never requires this.
        </p>
        <p>
          <Link className="paddle" href="/account">
            Sign in
          </Link>
        </p>
      </article>
    );
  }

  const [followed, answers, board, currency, rates] = await Promise.all([
    followingUsers(user.id),
    visitorAnswers(),
    boardQuestions(),
    currentCurrency(),
    comparisonRates(),
  ]);

  if (followed.length === 0) {
    return (
      <article className="account-page">
        <p className="eyebrow">Followed tags</p>
        <h1>Digest</h1>
        <p className="lede">
          You’re not following anyone yet. Open a profile with a handle and tap Follow.
        </p>
        <p className="fine">
          <Link className="text-link" href="/explore">
            Explore the absurd
          </Link>
        </p>
      </article>
    );
  }

  const bySlug = new Map(board.map((question) => [question.slug, question]));
  const handleBySession = new Map<string, string>();
  await Promise.all(
    followed.map(async (person) => {
      if (!person.handle) return;
      const sessions = await sessionIdsForUser(person.id);
      for (const sid of sessions) handleBySession.set(sid, person.handle);
    }),
  );

  const feed = answers
    .filter((answer) => handleBySession.has(answer.sessionId) || followed.some((person) => person.id === answer.userId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .flatMap((answer) => {
      const question = bySlug.get(answer.questionSlug);
      if (!question) return [];
      const handle =
        (answer.userId && followed.find((person) => person.id === answer.userId)?.handle) ||
        handleBySession.get(answer.sessionId);
      if (!handle) return [];
      return [{ answer, question, handle }];
    })
    .slice(0, 40);

  return (
    <article className="account-page profile-page">
      <p className="eyebrow">Followed tags</p>
      <h1>Digest</h1>
      <p className="lede">
        Recent prices from {followed.length === 1 ? `@${followed[0].handle}` : `${followed.length} handles`}. Still
        opinions. Still not for sale.
      </p>
      {feed.length === 0 ? (
        <p className="empty-note">No tags from people you follow yet.</p>
      ) : (
        <ul className="profile-tags">
          {feed.map(({ answer, question, handle }) => {
            const label = formatMoney(fromUsd(answer.amountUsd, currency, rates), currency);
            return (
              <li key={answer.id}>
                <Link href={`/q/${question.slug}/card/${answer.id}`}>
                  <span className="mono">@{handle} · Lot {question.lot}</span>
                  <span className="profile-title">{question.title}</span>
                  <span className="price-figure profile-price">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <p className="fine">
        <Link className="text-link" href="/explore">
          Explore the absurd
        </Link>
      </p>
    </article>
  );
}

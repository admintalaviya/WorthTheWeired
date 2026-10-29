import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FollowButton } from "@/components/FollowButton";
import { sessionIdsForUser, findUserByHandle } from "@/lib/accounts";
import { currentUser } from "@/lib/auth";
import { boardQuestions } from "@/lib/catalog";
import { formatMoney, fromUsd } from "@/lib/currency";
import { isFollowing } from "@/lib/follows";
import { comparisonRates } from "@/lib/rates";
import { currentCurrency } from "@/lib/session";
import { visitorAnswers } from "@/lib/store";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const user = await findUserByHandle(handle);
  if (!user?.handle) return { title: "Profile" };
  const path = `/u/${user.handle}`;
  const title = `@${user.handle}`;
  const description = `Tags named by @${user.handle} on WorthTheWeird. Hypothetical prices only.`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} · WorthTheWeird`,
      description,
      url: path,
      siteName: "WorthTheWeird",
    },
    twitter: {
      card: "summary",
      title: `${title} · WorthTheWeird`,
      description,
    },
  };
}

export default async function ProfilePage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const profile = await findUserByHandle(handle);
  if (!profile?.handle) notFound();

  const [viewer, sessions, answers, board, currency, rates] = await Promise.all([
    currentUser(),
    sessionIdsForUser(profile.id),
    visitorAnswers(),
    boardQuestions(),
    currentCurrency(),
    comparisonRates(),
  ]);
  const following = viewer ? await isFollowing(viewer.id, profile.id) : false;
  const self = viewer?.id === profile.id;
  const sessionSet = new Set(sessions);
  const bySlug = new Map(board.map((question) => [question.slug, question]));
  const tagged = answers
    .filter(
      (answer) =>
        sessionSet.has(answer.sessionId) || (profile.id && answer.userId === profile.id),
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .flatMap((answer) => {
      const question = bySlug.get(answer.questionSlug);
      if (!question) return [];
      return [{ answer, question }];
    })
    .slice(0, 40);

  return (
    <article className="account-page profile-page">
      <p className="eyebrow">Named on the board</p>
      <h1>@{profile.handle}</h1>
      <p className="lede">
        Optional handle. Prices are still opinions. Nothing here is for sale.
      </p>
      {self ? (
        <p className="follow-hint">
          This is you.{" "}
          <Link className="text-link" href="/digest">
            Open your digest
          </Link>
          .
        </p>
      ) : (
        <FollowButton handle={profile.handle} following={following} signedIn={Boolean(viewer)} />
      )}
      {tagged.length === 0 ? (
        <p className="empty-note">No public tags yet from linked sessions.</p>
      ) : (
        <ul className="profile-tags">
          {tagged.map(({ answer, question }) => {
            const label = formatMoney(fromUsd(answer.amountUsd, currency, rates), currency);
            return (
              <li key={answer.id}>
                <Link href={`/q/${question.slug}/card/${answer.id}`}>
                  <span className="mono">Lot {question.lot}</span>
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

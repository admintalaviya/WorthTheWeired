import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Misprint } from "@/components/Misprint";
import { PriceTag } from "@/components/PriceTag";
import { boardQuestions } from "@/lib/catalog";
import { summarize } from "@/lib/community";
import { lotOfTheDay } from "@/lib/daily";
import { getQuestion } from "@/lib/questions";
import { websiteJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: {
    absolute: "WorthTheWeird — Ridiculous questions. Serious prices.",
  },
  description:
    "Name a hypothetical price on an absurd situation, then see The Internet’s Price — the middle of the crowd. No auctions. No payments.",
  alternates: { canonical: "/" },
};

const HOME_EXTRA = [
  "pizza-year",
  "extra-sleep",
  "search-history",
  "laundry-forever",
  "monday-forever",
  "fluent-morning",
] as const;

export default async function HomePage() {
  const board = await boardQuestions();
  const daily = lotOfTheDay(board) ?? getQuestion("smartphone-month");
  const paid = getQuestion("friend-haircut");
  const pay = getQuestion("never-traffic");
  if (!daily || !paid || !pay) return null;

  const featuredSlugs = new Set([daily.slug, paid.slug, pay.slug]);
  const extras = HOME_EXTRA.map((slug) => getQuestion(slug))
    .filter((question): question is NonNullable<typeof question> => Boolean(question))
    .filter((question) => !featuredSlugs.has(question.slug))
    .slice(0, 6);

  const fill = board.filter((question) => !featuredSlugs.has(question.slug) && !extras.some((e) => e.slug === question.slug));
  const more = [...extras, ...fill].slice(0, 6);

  const [dailyCount, paidCount, payCount, ...moreCounts] = await Promise.all([
    summarize(daily.slug),
    summarize(paid.slug),
    summarize(pay.slug),
    ...more.map((question) => summarize(question.slug)),
  ]);

  return (
    <>
      <JsonLd data={websiteJsonLd()} />
      <section className="hero">
        <div>
          <p className="eyebrow">The Internet’s Auction of Opinions</p>
          <h1 className="hero-title">
            <Misprint text="How much" />
            <Misprint text="would it" />
            <Misprint text="take?" />
          </h1>
          <p className="lede">Put a price on the ridiculous. Compare it with the internet.</p>
          <div className="hero-actions">
            <Link className="paddle" href={`/q/${daily.slug}`}>
              Name your price
            </Link>
            <Link className="text-link help-inline" href="/help">
              How it works
            </Link>
          </div>
          <p className="fine">Your number is hypothetical. The Internet’s Price is the middle answer, not a bill.</p>
        </div>
        <div className="feature-wrap">
          <p className="sticker">No real money</p>
          <p className="daily-flag mono">Lot of the day · {daily.lot}</p>
          <PriceTag question={daily} count={dailyCount.count} featured />
        </div>
      </section>
      <section className="split-section" aria-labelledby="sides">
        <h2 id="sides">Two piles. Prices from one never sit with the other.</h2>
        <div className="spread">
          <div>
            <p className="side-kicker">You would need to be paid</p>
            <PriceTag question={paid} count={paidCount.count} />
          </div>
          <div>
            <p className="side-kicker">You would pay</p>
            <PriceTag question={pay} count={payCount.count} />
          </div>
        </div>
      </section>
      {more.length > 0 ? (
        <section className="home-board" aria-labelledby="more-board">
          <div className="home-board-head">
            <h2 id="more-board">More on the board</h2>
            <Link className="text-link" href="/explore">
              See the full catalog
            </Link>
          </div>
          <ul className="home-board-grid">
            {more.map((question, index) => (
              <li key={question.slug}>
                <PriceTag question={question} count={moreCounts[index]!.count} />
              </li>
            ))}
          </ul>
          <p className="home-board-foot">
            <Link className="nav-paddle is-outline" href="/propose">
              Propose a lot
            </Link>
            <Link className="text-link" href="/help">
              New here? Read Help
            </Link>
          </p>
        </section>
      ) : null}
    </>
  );
}

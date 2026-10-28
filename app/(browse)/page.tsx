import type { Metadata } from "next";
import Link from "next/link";
import { Misprint } from "@/components/Misprint";
import { PriceTag } from "@/components/PriceTag";
import { boardQuestions } from "@/lib/catalog";
import { summarize } from "@/lib/community";
import { lotOfTheDay } from "@/lib/daily";
import { getQuestion } from "@/lib/questions";

export const metadata: Metadata = {
  title: {
    absolute: "WorthTheWeird — Ridiculous questions. Serious prices.",
  },
  description:
    "Name a hypothetical price on an absurd situation, then see The Internet’s Price — the middle of the crowd. No auctions. No payments.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const board = await boardQuestions();
  const daily = lotOfTheDay(board) ?? getQuestion("smartphone-month");
  const paid = getQuestion("friend-haircut");
  const pay = getQuestion("never-traffic");
  if (!daily || !paid || !pay) return null;
  const [dailyCount, paidCount, payCount] = await Promise.all([
    summarize(daily.slug),
    summarize(paid.slug),
    summarize(pay.slug),
  ]);

  return (
    <>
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
    </>
  );
}

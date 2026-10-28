import type { Metadata } from "next";
import Link from "next/link";
import { Misprint } from "@/components/Misprint";
import { PriceTag } from "@/components/PriceTag";
import { summarize } from "@/lib/community";
import { getQuestion } from "@/lib/questions";

export const metadata: Metadata = {
  title: "How much would it take?",
  description:
    "Put a price on the ridiculous. Compare your answer with the internet. Discover what your weirdness is worth.",
};

export default async function HomePage() {
  const featured = getQuestion("smartphone-month");
  const paid = getQuestion("friend-haircut");
  const pay = getQuestion("never-traffic");
  if (!featured || !paid || !pay) return null;
  const [featuredCount, paidCount, payCount] = await Promise.all([
    summarize(featured.slug),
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
          <p className="lede">
            Put a price on the ridiculous. Compare your answer with the internet. Discover what your weirdness is
            worth.
          </p>
          <p className="tagline">Ridiculous questions. Serious prices.</p>
          <div className="hero-actions">
            <Link className="paddle" href={`/q/${featured.slug}`}>
              Name your price
            </Link>
            <Link className="text-link" href="/explore">
              Explore the absurd
            </Link>
          </div>
          <p className="fine">Your number is hypothetical. The Internet’s Price is the middle answer, not a bill.</p>
        </div>
        <div className="feature-wrap">
          <p className="sticker">No real money</p>
          <PriceTag question={featured} count={featuredCount.count} featured />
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

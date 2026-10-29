import type { Metadata } from "next";
import Link from "next/link";
import { Misprint } from "@/components/Misprint";
import { PriceTag } from "@/components/PriceTag";
import { TagShell } from "@/components/TagShell";
import { boardQuestions } from "@/lib/catalog";
import { summarize } from "@/lib/community";
import { formatMoney, fromUsd } from "@/lib/currency";
import { lotOfTheDay } from "@/lib/daily";
import { getQuestion, typeLabel } from "@/lib/questions";
import { comparisonRates } from "@/lib/rates";
import { currentCurrency } from "@/lib/session";

export const metadata: Metadata = {
  title: "Help",
  description:
    "What WorthTheWeird is, how a tag prints, and why The Internet’s Price is the middle of the crowd — hypothetical only.",
  alternates: { canonical: "/help" },
  openGraph: {
    title: "Help · WorthTheWeird",
    description: "Ridiculous questions. Serious prices. Here’s how the catalog works.",
  },
};

export default async function HelpPage() {
  const board = await boardQuestions();
  const daily = lotOfTheDay(board) ?? getQuestion("smartphone-month");
  if (!daily) return null;

  const [summary, currency, rates] = await Promise.all([
    summarize(daily.slug),
    currentCurrency(),
    comparisonRates(),
  ]);
  const internet = formatMoney(fromUsd(summary.medianUsd, currency, rates), currency);
  const sampleNamed = formatMoney(fromUsd(summary.medianUsd * 0.7, currency, rates), currency);

  return (
    <article className="help-page">
      <section className="help-hero">
        <div className="help-hero-copy">
          <p className="eyebrow">The desk explains</p>
          <h1>
            <Misprint text="What this is" />
          </h1>
          <p className="lede">
            WorthTheWeird is the Internet’s auction of opinions. You put a hypothetical price on an absurd situation,
            then see The Internet’s Price — the middle of everyone who named one on that lot. Nothing is for sale.
            Nothing is charged.
          </p>
          <div className="help-actions help-actions-inline">
            <Link className="paddle" href={`/q/${daily.slug}`}>
              Name your price
            </Link>
            <Link className="nav-paddle is-outline" href="/explore">
              Explore the absurd
            </Link>
          </div>
          <div className="help-print" aria-labelledby="print">
            <h2 id="print" className="help-print-heading">
              How a tag prints
            </h2>
            <ol className="help-steps help-steps-stack">
              <li className="help-step">
                <p className="stamp">1 · Open a lot</p>
                <p className="help-step-title">Pick a ridiculous question</p>
                <p>
                  Lots sit in two piles. The count is visible. The middle stays hidden until you answer.
                </p>
              </li>
              <li className="help-step">
                <p className="stamp">2 · Stamp a price</p>
                <p className="help-step-title">Name what it would take</p>
                <p>
                  Enter a number in your currency. Optional why. One price per person per lot.
                </p>
              </li>
              <li className="help-step">
                <p className="stamp">3 · Read the tag</p>
                <p className="help-step-title">Your number vs the middle</p>
                <p>
                  The Internet’s Price is the <strong>median</strong> on that lot. Share or challenge a friend.
                </p>
              </li>
            </ol>
          </div>
        </div>
        <aside className="help-hero-visual" aria-label="Demo lot and stamped tag">
          <p className="daily-flag mono">Demo · Lot of the day · {daily.lot}</p>
          <PriceTag question={daily} count={summary.count} featured />
          <TagShell className="help-demo-result">
            <p className="kicker">After you stamp</p>
            <div className="help-demo-figures">
              <div>
                <p className="kicker">You named</p>
                <p className="price-figure">{sampleNamed}</p>
              </div>
              <div>
                <p className="kicker">The Internet’s Price</p>
                <p className="price-figure internet-price misprint">
                  <span className="misprint-offset" aria-hidden="true">
                    {internet}
                  </span>
                  <span>{internet}</span>
                </p>
                <p className="figure-note mono">Middle of {summary.count}</p>
              </div>
            </div>
            <p className="fine">
              Sample figures for Lot {daily.lot} · {typeLabel(daily.type)}. Hypothetical — not a bill.
            </p>
          </TagShell>
        </aside>
      </section>

      <section className="help-block" aria-labelledby="piles">
        <h2 id="piles">Two piles. Never mixed.</h2>
        <div className="help-piles">
          <div className="help-pile">
            <p className="stamp">Name your price</p>
            <p className="help-step-title">You would need to be paid</p>
            <p>How much would someone have to pay you to… Answers from this pile never sit with the other.</p>
          </div>
          <div className="help-pile">
            <p className="stamp">What’s it worth</p>
            <p className="help-step-title">You would pay</p>
            <p>How much would you pay to… Same rule: its own crowd, its own middle.</p>
          </div>
        </div>
      </section>

      <div className="help-lower">
        <section className="help-block help-block-flush" aria-labelledby="money">
          <h2 id="money">Hypothetical only</h2>
          <p>
            The number is a unit of opinion. WorthTheWeird does not auction, charge, pay out, or hold balances.
            Comparison rates only line answers up across currencies. The yellow sticker on the home page means it: no
            real money.
          </p>
        </section>
        <section className="help-block help-block-flush" aria-labelledby="desk">
          <h2 id="desk">Optional desk tools</h2>
          <ul className="help-list">
            <li>
              <strong>Account</strong> — magic link, optional @handle so tags can say Named by.
            </li>
            <li>
              <strong>Follow / Digest</strong> — new tags from people you follow. No comments or coins.
            </li>
            <li>
              <strong>Propose a lot</strong> — held until the desk prints it.
            </li>
          </ul>
          <p className="fine">Naming a price never requires an account.</p>
        </section>
      </div>
    </article>
  );
}

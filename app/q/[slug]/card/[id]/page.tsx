import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LotMark } from "@/components/LotMark";
import { ShareBar } from "@/components/ShareBar";
import { TagShell } from "@/components/TagShell";
import { answeredSlugs, challengeTarget, findVisitorAnswer, findVisitorById, summarize } from "@/lib/community";
import { formatMoney, fromUsd } from "@/lib/currency";
import { nextLot } from "@/lib/next-lot";
import { boardQuestions, findQuestion } from "@/lib/catalog";
import { typeLabel } from "@/lib/questions";
import { comparisonRates } from "@/lib/rates";
import { currentCurrency, sessionId } from "@/lib/session";
import { placement } from "@/lib/stats";
import { comparisonLine, lotLine, pairLine, spreadInsight } from "@/lib/voice";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const question = await findQuestion(slug);
  if (!question) return { title: "Missing tag" };
  return {
    title: `The Internet’s Price for lot ${question.lot}`,
    description: question.title,
  };
}

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function CardPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; id: string }>;
  searchParams: Promise<{ vs?: string | string[] }>;
}) {
  const { slug, id } = await params;
  const question = await findQuestion(slug);
  const answer = await findVisitorById(id);
  if (!question || !answer || answer.questionSlug !== question.slug) notFound();

  const [currency, rates, sid] = await Promise.all([currentCurrency(), comparisonRates(), sessionId()]);
  const summary = await summarize(question.slug);
  const yours = answer.sessionId === sid;
  const mine = yours ? answer : await findVisitorAnswer(sid, question.slug);
  const requested = await challengeTarget(firstParam((await searchParams).vs), question.slug, sid);
  const them = yours ? requested : mine ? answer : undefined;
  const showPair = Boolean(mine && them && mine.id !== them.id);
  const answered = await answeredSlugs(sid);
  if (mine) answered.add(question.slug);
  const upcoming = mine ? nextLot(await boardQuestions(), answered, question.slug) : undefined;
  const place = placement(answer.amountUsd, summary.amountsUsd);
  const named = formatMoney(answer.amount, answer.currency);
  const internet = formatMoney(fromUsd(summary.medianUsd, currency, rates), currency);
  const averageLabel = formatMoney(fromUsd(summary.averageUsd, currency, rates), currency);
  const lowLabel = formatMoney(fromUsd(summary.lowUsd, currency, rates), currency);
  const highLabel = formatMoney(fromUsd(summary.highUsd, currency, rates), currency);
  const sameCurrency = answer.currency === currency;
  const namedInViewer = formatMoney(fromUsd(answer.amountUsd, currency, rates), currency);
  const who = yours ? "I" : "Someone";
  const shareText = sameCurrency
    ? `${who} named ${named}. The Internet’s Price is ${internet}. What would it take for you?`
    : `${who} named ${named}, about ${namedInViewer} in ${currency}. The Internet’s Price is ${internet}. What would it take for you?`;

  return (
    <article className="result-page">
      <p className="result-kicker">{yours ? "Your tag" : "A tag from the lot"}</p>
      <TagShell className="tag-result stamp-in">
        <div className="lot-head">
          <div className="lot-row">
            <span className="mono">Lot {question.lot}</span>
            <span className="stamp">{typeLabel(question.type)}</span>
          </div>
          <LotMark slug={question.slug} />
        </div>
        <h1>{question.title}</h1>
        <p className="deck">{question.deck}</p>
        <div className="result-figures">
          <div>
            <p className="kicker">{yours ? "You named" : "They named"}</p>
            <p className="price-figure">{named}</p>
          </div>
          <div>
            <p className="kicker">The Internet’s Price</p>
            <p className="price-figure internet-price misprint">
              <span className="misprint-offset" aria-hidden="true">
                {internet}
              </span>
              <span>{internet}</span>
            </p>
            <p className="figure-note mono">Middle of {summary.count} answers</p>
          </div>
        </div>
        {sameCurrency ? null : (
          <p className="compare-note">
            {named} is about {namedInViewer} in {currency}. That is the currency on the middle answer.
          </p>
        )}
        {showPair && mine && them ? (
          <p className="pair-note">
            They named {formatMoney(them.amount, them.currency)}. You named {formatMoney(mine.amount, mine.currency)}.{" "}
            {pairLine(question.type, mine.amountUsd, them.amountUsd)}
          </p>
        ) : null}
        <p className="verdict">{comparisonLine(question.type, place)}</p>
        <dl className="stat-row">
          <div>
            <dt>Responses</dt>
            <dd>{summary.count}</dd>
          </div>
          <div>
            <dt>Average</dt>
            <dd>{averageLabel}</dd>
          </div>
          <div>
            <dt>Range</dt>
            <dd>
              {lowLabel} – {highLabel}
            </dd>
          </div>
        </dl>
        <p className="insight">{spreadInsight(summary.lowUsd, summary.medianUsd, summary.highUsd)}</p>
        <p className="median-note">The average gets pulled around by wild tags. The median stays in the middle.</p>
        <p className="opening-note">{lotLine(summary)}</p>
        <p className="rate-note">
          Comparison rates from {rates.label}. They line the answers up. Nothing on this tag is for sale.
        </p>
      </TagShell>
      {mine ? null : (
        <p className="challenge-row">
          <Link className="paddle" href={`/q/${question.slug}?vs=${answer.id}`}>
            {question.type === "name" ? "Name yours" : "Name what it’s worth"}
          </Link>
        </p>
      )}
      <ShareBar cardPath={`/q/${question.slug}/card/${answer.id}`} text={shareText} />
      {upcoming ? (
        <aside className="next-lot">
          <p>Another one</p>
          <Link href={`/q/${upcoming.slug}`}>
            <span className="mono">Lot {upcoming.lot}</span>
            {upcoming.title}
          </Link>
        </aside>
      ) : null}
      <p className="fine">
        <Link className="text-link" href="/explore">
          Explore another lot
        </Link>
      </p>
    </article>
  );
}

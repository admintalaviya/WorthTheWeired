import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DuelCard } from "@/components/DuelCard";
import { House } from "@/components/House";
import { LotMark } from "@/components/LotMark";
import { ReportForm } from "@/components/ReportForm";
import { ShareBar } from "@/components/ShareBar";
import { TagShell } from "@/components/TagShell";
import { answeredSlugs, challengeTarget, findVisitorAnswer, findVisitorById, summarize } from "@/lib/community";
import { formatMoney, fromUsd } from "@/lib/currency";
import { readGuess } from "@/lib/guess";
import { nextLot } from "@/lib/next-lot";
import { boardQuestions, findQuestion } from "@/lib/catalog";
import { typeLabel } from "@/lib/questions";
import { comparisonRates } from "@/lib/rates";
import { currentCurrency, sessionId } from "@/lib/session";
import { placement } from "@/lib/stats";
import { comparisonLine, guessLine, lotLine, methodLine, pairLine, spreadInsight } from "@/lib/voice";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}): Promise<Metadata> {
  const { slug, id } = await params;
  const question = await findQuestion(slug);
  const answer = await findVisitorById(id);
  if (!question || !answer || answer.questionSlug !== question.slug) notFound();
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
  searchParams: Promise<{ vs?: string | string[]; noted?: string | string[] }>;
}) {
  const { slug, id } = await params;
  const query = await searchParams;
  const question = await findQuestion(slug);
  const answer = await findVisitorById(id);
  if (!question || !answer || answer.questionSlug !== question.slug) notFound();

  const [currency, rates, sid] = await Promise.all([currentCurrency(), comparisonRates(), sessionId()]);
  const summary = await summarize(question.slug);
  const yours = answer.sessionId === sid;
  const mine = yours ? answer : await findVisitorAnswer(sid, question.slug);
  const requested = await challengeTarget(firstParam(query.vs), question.slug, sid);
  const noted = firstParam(query.noted) === "1";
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
  const shareText = showPair && mine && them
    ? `${who} named ${formatMoney(mine.amount, mine.currency)}. They named ${formatMoney(them.amount, them.currency)}. ${pairLine(question.type, mine.amountUsd, them.amountUsd)} The Internet’s Price is ${internet}.`
    : sameCurrency
      ? `${who} named ${named}. The Internet’s Price is ${internet}. What would it take for you?`
      : `${who} named ${named}, about ${namedInViewer} in ${currency}. The Internet’s Price is ${internet}. What would it take for you?`;

  const locked = yours ? await readGuess(question.slug) : undefined;
  const guessLabel = locked ? formatMoney(locked.amount, locked.currency) : null;
  const cardPath = showPair && them
    ? `/q/${question.slug}/card/${answer.id}?vs=${encodeURIComponent(them.id)}`
    : `/q/${question.slug}/card/${answer.id}`;

  return (
    <article className="result-page">
      <div className="result-spread">
        <div className="result-main">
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
        {guessLabel && locked ? (
          <p className="guess-note">
            You guessed {guessLabel}. {guessLine(locked.amountUsd, summary.medianUsd)}
          </p>
        ) : null}
        {showPair && mine && them ? <DuelCard type={question.type} mine={mine} them={them} /> : null}
        <div className="verdict-row">
          <p className="verdict">{comparisonLine(question.type, place)}</p>
          <House
            className="house-inline"
            lowerPercent={place.lowerPercent}
            yours={yours}
            alone={place.tiedLot || summary.count < 2}
          />
        </div>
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
        <p className="method-note">{methodLine()}</p>
      </TagShell>
        </div>
        <House
          className="house-aside"
          lowerPercent={place.lowerPercent}
          yours={yours}
          alone={place.tiedLot || summary.count < 2}
        />
      </div>
      {mine ? null : (
        <p className="challenge-row">
          <Link className="paddle" href={`/q/${question.slug}?vs=${answer.id}`}>
            {question.type === "name" ? "Name yours" : "Name what it’s worth"}
          </Link>
        </p>
      )}
      <ShareBar
        cardPath={cardPath}
        storyPath={`/q/${question.slug}/card/${answer.id}/story`}
        text={shareText}
      />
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
      {noted ? <p className="challenge-note">The desk has it. The tag stays up.</p> : null}
      <ReportForm slug={question.slug} answerId={answer.id} versus={requested?.id} />
    </article>
  );
}

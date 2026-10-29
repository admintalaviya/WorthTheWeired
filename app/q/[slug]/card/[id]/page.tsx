import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DuelCard } from "@/components/DuelCard";
import { House } from "@/components/House";
import { LotMark } from "@/components/LotMark";
import { NoteForm } from "@/components/NoteForm";
import { PriceTag } from "@/components/PriceTag";
import { ReportForm } from "@/components/ReportForm";
import { ShareBar } from "@/components/ShareBar";
import { TagShell } from "@/components/TagShell";
import { findUserBySession } from "@/lib/accounts";
import { currentUser } from "@/lib/auth";
import { deskSessions, ownsSession } from "@/lib/continuity";
import { answeredSlugs, challengeTarget, findVisitorAnswer, findVisitorById, summarize } from "@/lib/community";
import { formatMoney, fromUsd } from "@/lib/currency";
import { moreInPile, nextLot } from "@/lib/next-lot";
import { boardQuestions, findQuestion } from "@/lib/catalog";
import { typeLabel } from "@/lib/questions";
import { comparisonRates } from "@/lib/rates";
import { currentCurrency } from "@/lib/session";
import { placement } from "@/lib/stats";
import { lotCardMetadata } from "@/lib/seo";
import { withShareHashtags } from "@/lib/share-copy";
import {
  comparisonLine,
  encoreLine,
  lotLine,
  methodLine,
  methodSummary,
  pairLine,
  spreadInsight,
} from "@/lib/voice";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}): Promise<Metadata> {
  const { slug, id } = await params;
  const question = await findQuestion(slug);
  const answer = await findVisitorById(id);
  if (!question || !answer || answer.questionSlug !== question.slug) notFound();
  return lotCardMetadata(question);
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

  const [currency, rates, sessions, author, user, board] = await Promise.all([
    currentCurrency(),
    comparisonRates(),
    deskSessions(),
    findUserBySession(answer.sessionId),
    currentUser(),
    boardQuestions(),
  ]);
  const summary = await summarize(question.slug);
  const yours = ownsSession(sessions, answer.sessionId) || Boolean(user && answer.userId === user.id);
  const mine = yours ? answer : await findVisitorAnswer(sessions, question.slug, user?.id);
  const requested = await challengeTarget(firstParam(query.vs), question.slug, sessions, user?.id);
  const noted = firstParam(query.noted) === "1";
  const them = yours ? requested : mine ? answer : undefined;
  const showPair = Boolean(mine && them && mine.id !== them.id);
  const answered = await answeredSlugs(sessions);
  if (mine) answered.add(question.slug);
  const upcoming = mine ? nextLot(board, answered, question.slug) : undefined;
  const pileMore = mine ? moreInPile(board, answered, question.type, question.slug, 3) : [];
  const pileCounts = await Promise.all(pileMore.map((item) => summarize(item.slug)));
  const place = placement(answer.amountUsd, summary.amountsUsd);
  const named = formatMoney(answer.amount, answer.currency);
  const internet = formatMoney(fromUsd(summary.medianUsd, currency, rates), currency);
  const averageLabel = formatMoney(fromUsd(summary.averageUsd, currency, rates), currency);
  const lowLabel = formatMoney(fromUsd(summary.lowUsd, currency, rates), currency);
  const highLabel = formatMoney(fromUsd(summary.highUsd, currency, rates), currency);
  const sameCurrency = answer.currency === currency;
  const namedInViewer = formatMoney(fromUsd(answer.amountUsd, currency, rates), currency);
  const who = yours ? "I" : "Someone";
  const shareBody =
    showPair && mine && them
      ? `${who} named ${formatMoney(mine.amount, mine.currency)}. They named ${formatMoney(them.amount, them.currency)}. ${pairLine(question.type, mine.amountUsd, them.amountUsd)} The Internet’s Price is ${internet}.`
      : sameCurrency
        ? `${who} named ${named}. The Internet’s Price is ${internet}. What would it take for you?`
        : `${who} named ${named}, about ${namedInViewer} in ${currency}. The Internet’s Price is ${internet}. What would it take for you?`;
  const shareText = withShareHashtags(shareBody, question);

  const cardPath =
    showPair && them
      ? `/q/${question.slug}/card/${answer.id}?vs=${encodeURIComponent(them.id)}`
      : `/q/${question.slug}/card/${answer.id}`;
  const storyPath = `/q/${question.slug}/card/${answer.id}/story`;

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
                {author?.handle ? (
                  <p className="named-by mono">
                    Named by{" "}
                    <Link className="text-link" href={`/u/${author.handle}`}>
                      @{author.handle}
                    </Link>
                  </p>
                ) : null}
                {answer.note ? <p className="tag-note">“{answer.note}”</p> : null}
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
            {yours ? <NoteForm slug={question.slug} answerId={answer.id} note={answer.note} /> : null}
            <details className="method-fold result-fine-print">
              <summary>Lot fine print</summary>
              <p className="median-note">The average gets pulled around by wild tags. The median stays in the middle.</p>
              <p className="opening-note">{lotLine(summary)}</p>
              <p className="rate-note">
                Comparison rates from {rates.label}. They line the answers up. Nothing on this tag is for sale.
              </p>
              <p className="method-note">{methodLine()}</p>
              <p className="fine method-fold-label">{methodSummary()}</p>
            </details>
          </TagShell>
        </div>
        <House
          className="house-aside"
          lowerPercent={place.lowerPercent}
          yours={yours}
          alone={place.tiedLot || summary.count < 2}
        />
      </div>

      <section className="result-encore" aria-label="What next">
        <p className="encore-line">{encoreLine(place, yours)}</p>
        <div className="encore-paddles">
          {mine && upcoming ? (
            <Link className="paddle" href={`/q/${upcoming.slug}`}>
              Stamp another lot
            </Link>
          ) : null}
          {mine ? (
            <ShareBar
              cardPath={cardPath}
              storyPath={storyPath}
              text={shareText}
              showChallenge
              showTools={false}
              challengeClassName="paddle"
            />
          ) : (
            <Link className="paddle" href={`/q/${question.slug}?vs=${answer.id}`}>
              {question.type === "name" ? "Name your price" : "Say what it’s worth"}
            </Link>
          )}
        </div>
        {mine && upcoming ? (
          <p className="encore-next">
            <span className="mono">Next · Lot {upcoming.lot}</span>
            {upcoming.title}
          </p>
        ) : null}
      </section>

      <ShareBar
        cardPath={cardPath}
        storyPath={storyPath}
        text={shareText}
        showChallenge={false}
        showTools
      />

      {pileMore.length > 0 ? (
        <section className="result-pile" aria-labelledby="same-pile">
          <div className="result-pile-head">
            <h2 id="same-pile">
              {question.type === "name" ? "More you’d need to be paid" : "More you’d pay for"}
            </h2>
            <Link className="text-link" href={`/explore?type=${question.type}`}>
              Same pile
            </Link>
          </div>
          <ul className="result-pile-grid">
            {pileMore.map((item, index) => (
              <li key={item.slug}>
                <PriceTag question={item} count={pileCounts[index]!.count} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="fine result-explore">
        <Link className="text-link" href="/explore">
          Explore the full board
        </Link>
        {!user && yours ? (
          <>
            {" · "}
            <Link className="text-link" href="/account">
              Optional: keep this tag with an account
            </Link>
          </>
        ) : null}
      </p>
      {noted ? <p className="challenge-note">The desk has it. The tag stays up.</p> : null}
      <ReportForm slug={question.slug} answerId={answer.id} versus={requested?.id} />
    </article>
  );
}

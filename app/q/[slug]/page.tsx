import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChallengeBanner } from "@/components/ChallengeBanner";
import { LotMark } from "@/components/LotMark";
import { PriceForm } from "@/components/PriceForm";
import { ReportForm } from "@/components/ReportForm";
import { currentUser } from "@/lib/auth";
import { deskSessions } from "@/lib/continuity";
import { challengeTarget, findVisitorAnswer, summarize } from "@/lib/community";
import {
  currencySymbol,
  formatMoney,
  getCurrency,
  maximumAmount,
  minimumAmount,
  quickPicks,
} from "@/lib/currency";
import { boardQuestions, findQuestion } from "@/lib/catalog";
import { lotOfTheDay } from "@/lib/daily";
import { typeHint, typeLabel } from "@/lib/questions";
import { comparisonRates } from "@/lib/rates";
import { currentCurrency } from "@/lib/session";
import { lotMetadata } from "@/lib/seo";
import { methodLine } from "@/lib/voice";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const question = await findQuestion(slug);
  if (!question) notFound();
  return lotMetadata(question);
}

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function QuestionPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ vs?: string | string[]; noted?: string | string[] }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const question = await findQuestion(slug);
  if (!question) notFound();

  const [currency, rates, sessions, board, user] = await Promise.all([
    currentCurrency(),
    comparisonRates(),
    deskSessions(),
    boardQuestions(),
    currentUser(),
  ]);
  const summary = await summarize(question.slug);
  const existing = await findVisitorAnswer(sessions, question.slug, user?.id);
  const versus = await challengeTarget(firstParam(query.vs), slug, sessions, user?.id);
  const noted = firstParam(query.noted) === "1";
  const daily = lotOfTheDay(board)?.slug === question.slug;
  if (existing && versus) redirect(`/q/${slug}/card/${existing.id}?vs=${encodeURIComponent(versus.id)}`);
  const currencyName = getCurrency(currency).name;

  return (
    <article className="question-page">
      <div className="lot-head">
        <p className="eyebrow">
          Lot {question.lot} · {typeLabel(question.type)}
          {daily ? " · Lot of the day" : ""}
        </p>
        <LotMark slug={question.slug} />
      </div>
      <h1>{question.title}</h1>
      <p className="deck">{question.deck}</p>
      <p className="count-line">
        <span className="mono">{summary.count} prices named.</span> {typeHint(question.type)}. The middle stays hidden
        until you answer.
      </p>
      <p className="method-note">{methodLine()}</p>
      {versus && !existing ? <ChallengeBanner them={versus} type={question.type} /> : null}
      {existing ? (
        <aside className="already">
          <p>You already named {formatMoney(existing.amount, existing.currency)} on this one.</p>
          <Link className="paddle" href={`/q/${question.slug}/card/${existing.id}`}>
            See your tag
          </Link>
        </aside>
      ) : (
        <PriceForm
          slug={question.slug}
          currency={currency}
          symbol={currencySymbol(currency)}
          currencyName={currencyName}
          picks={quickPicks(currency, rates)}
          minLabel={formatMoney(minimumAmount(currency, rates), currency)}
          maxLabel={formatMoney(maximumAmount(currency, rates), currency)}
          versus={versus?.id}
          daily={daily}
        />
      )}
      {noted ? <p className="challenge-note">The desk has it. The lot stays up.</p> : null}
      <ReportForm slug={question.slug} />
    </article>
  );
}

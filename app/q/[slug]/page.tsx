import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { LotMark } from "@/components/LotMark";
import { PriceForm } from "@/components/PriceForm";
import { ReportForm } from "@/components/ReportForm";
import { challengeTarget, findVisitorAnswer, summarize } from "@/lib/community";
import {
  currencySymbol,
  formatMoney,
  getCurrency,
  maximumAmount,
  minimumAmount,
  quickPicks,
} from "@/lib/currency";
import { findQuestion } from "@/lib/catalog";
import { typeHint, typeLabel } from "@/lib/questions";
import { comparisonRates } from "@/lib/rates";
import { currentCurrency, sessionId } from "@/lib/session";
import { methodLine } from "@/lib/voice";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const question = await findQuestion(slug);
  if (!question) return { title: "Missing lot" };
  return {
    title: question.title,
    description: question.deck,
  };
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

  const [currency, rates, sid] = await Promise.all([currentCurrency(), comparisonRates(), sessionId()]);
  const summary = await summarize(question.slug);
  const existing = await findVisitorAnswer(sid, question.slug);
  const versus = await challengeTarget(firstParam(query.vs), slug, sid);
  const noted = firstParam(query.noted) === "1";
  if (existing && versus) redirect(`/q/${slug}/card/${existing.id}?vs=${encodeURIComponent(versus.id)}`);
  const currencyName = getCurrency(currency).name;
  const theirs = versus ? formatMoney(versus.amount, versus.currency) : "";

  return (
    <article className="question-page">
      <div className="lot-head">
        <p className="eyebrow">
          Lot {question.lot} · {typeLabel(question.type)}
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
      {versus && !existing ? <p className="challenge-note">They named {theirs}. Your turn.</p> : null}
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
        />
      )}
      {noted ? <p className="challenge-note">The desk has it. The lot stays up.</p> : null}
      <ReportForm slug={question.slug} />
    </article>
  );
}

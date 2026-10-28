import type { Metadata } from "next";
import Link from "next/link";
import { Misprint } from "@/components/Misprint";
import { PriceTag } from "@/components/PriceTag";
import { summarize } from "@/lib/community";
import { boardQuestions } from "@/lib/catalog";
import { filterQuestions, normalizeQuery } from "@/lib/search";
import type { QuestionType } from "@/lib/types";

export const metadata: Metadata = {
  title: "Explore the absurd",
  description: "Ridiculous situations with hypothetical prices. Name yours, then see the middle of the crowd.",
};

const spans = [7, 5, 4, 8, 6, 6];

function isType(value: string | undefined): value is QuestionType {
  return value === "name" || value === "worth";
}

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function boardHref(type: QuestionType | undefined, query: string): string {
  const params = new URLSearchParams();
  if (type) params.set("type", type);
  if (query) params.set("q", query);
  const search = params.toString();
  return search ? `/explore?${search}` : "/explore";
}

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string | string[]; q?: string | string[] }>;
}) {
  const params = await searchParams;
  const typeParam = firstParam(params.type);
  const filter = isType(typeParam) ? typeParam : undefined;
  const query = normalizeQuery(firstParam(params.q));
  const questions = await boardQuestions();
  const typed = filter ? questions.filter((question) => question.type === filter) : questions;
  const lots = filterQuestions(typed, query);
  const counts = await Promise.all(lots.map((question) => summarize(question.slug)));

  return (
    <>
      <header className="page-intro">
        <p className="eyebrow">The board</p>
        <h1>
          <Misprint text="Explore the absurd" />
        </h1>
        <p className="lede">
          One pile asks what you would need to be paid. The other asks what you would pay. Each question keeps its own
          answers.
        </p>
        <nav className="filters" aria-label="Question types">
          <Link href={boardHref(undefined, query)} aria-current={filter ? undefined : "page"}>
            All lots
          </Link>
          <Link href={boardHref("name", query)} aria-current={filter === "name" ? "page" : undefined}>
            Name your price
          </Link>
          <Link href={boardHref("worth", query)} aria-current={filter === "worth" ? "page" : undefined}>
            What’s it worth
          </Link>
        </nav>
        {query ? (
          <p className="find-note">
            {lots.length === 0
              ? `Nothing on the board matches “${query}”.`
              : lots.length === 1
                ? "1 lot matches."
                : `${lots.length} lots match.`}{" "}
            <Link href={boardHref(filter, "")}>Clear this search</Link>
          </p>
        ) : null}
      </header>
      {lots.length > 0 ? (
        <ul className="board">
          {lots.map((question, index) => (
            <li key={question.slug} className={`span-${spans[index % spans.length]}`}>
              <PriceTag question={question} count={counts[index]?.count ?? 0} />
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

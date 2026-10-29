import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LotFind } from "@/components/LotFind";
import { Misprint } from "@/components/Misprint";
import { PriceTag } from "@/components/PriceTag";
import { recentVisitorCount, summarize } from "@/lib/community";
import { boardQuestions } from "@/lib/catalog";
import { byHeat, heatScore } from "@/lib/heat";
import { filterQuestions, normalizeQuery } from "@/lib/search";
import type { QuestionType } from "@/lib/types";

export const metadata: Metadata = {
  title: "Explore the absurd",
  description:
    "Browse ridiculous hypothetical price questions. Filter by Name your price or What’s it worth, sort Hot, then stamp your number against The Internet’s Price.",
  alternates: { canonical: "/explore" },
  openGraph: {
    title: "Explore the absurd · WorthTheWeird",
    description: "Ridiculous situations. Hypothetical prices. See the middle of the crowd.",
  },
};

const spans = [7, 5, 4, 8, 6, 6];

function isType(value: string | undefined): value is QuestionType {
  return value === "name" || value === "worth";
}

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function boardHref(type: QuestionType | undefined, query: string, sort: "board" | "hot"): string {
  const params = new URLSearchParams();
  if (type) params.set("type", type);
  if (query) params.set("q", query);
  if (sort === "hot") params.set("sort", "hot");
  const search = params.toString();
  return search ? `/explore?${search}` : "/explore";
}

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string | string[]; q?: string | string[]; sort?: string | string[] }>;
}) {
  const params = await searchParams;
  const typeParam = firstParam(params.type);
  const filter = isType(typeParam) ? typeParam : undefined;
  const query = normalizeQuery(firstParam(params.q));
  const sort = firstParam(params.sort) === "hot" ? "hot" : "board";
  const questions = await boardQuestions();
  const typed = filter ? questions.filter((question) => question.type === filter) : questions;
  const matched = filterQuestions(typed, query);
  const summaries = await Promise.all(matched.map((question) => summarize(question.slug)));
  const recent = await Promise.all(matched.map((question) => recentVisitorCount(question.slug)));
  const heated = byHeat(
    matched.map((question, index) => {
      const summary = summaries[index]!;
      const recentVisitors = recent[index] ?? 0;
      return {
        question,
        summary,
        recentVisitors,
        score: heatScore(summary.visitorCount, recentVisitors, summary.medianUsd, summary.highUsd),
      };
    }),
  );
  const rows = sort === "hot" ? heated : matched.map((question, index) => ({
    question,
    summary: summaries[index]!,
    recentVisitors: recent[index] ?? 0,
    score: 0,
  }));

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
        <Suspense fallback={<div className="lot-find" aria-hidden="true" />}>
          <LotFind />
        </Suspense>
        <nav className="filters" aria-label="Question types">
          <span className="filter-label">Pile</span>
          <Link href={boardHref(undefined, query, sort)} aria-current={filter ? undefined : "page"}>
            All lots
          </Link>
          <Link href={boardHref("name", query, sort)} aria-current={filter === "name" ? "page" : undefined}>
            Name your price
          </Link>
          <Link href={boardHref("worth", query, sort)} aria-current={filter === "worth" ? "page" : undefined}>
            What’s it worth
          </Link>
        </nav>
        <nav className="filters sort-filters" aria-label="Board order">
          <span className="filter-label">Order</span>
          <Link href={boardHref(filter, query, "board")} aria-current={sort === "board" ? "page" : undefined}>
            Catalog
          </Link>
          <Link href={boardHref(filter, query, "hot")} aria-current={sort === "hot" ? "page" : undefined}>
            Hot
          </Link>
        </nav>
        {query ? (
          <p className="find-note">
            {rows.length === 0
              ? `Nothing on the board matches “${query}”.`
              : rows.length === 1
                ? "1 lot matches."
                : `${rows.length} lots match.`}{" "}
            <Link href={boardHref(filter, "", sort)}>Clear this search</Link>
          </p>
        ) : null}
      </header>
      {rows.length > 0 ? (
        <ul className="board">
          {rows.map((row, index) => (
            <li key={row.question.slug} className={`span-${spans[index % spans.length]}`}>
              <PriceTag question={row.question} count={row.summary.count} />
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

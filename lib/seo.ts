import type { Metadata } from "next";
import { typeLabel } from "./questions";
import { siteUrl } from "./site";
import type { Question } from "./types";

export function lotPath(slug: string): string {
  return `/q/${slug}`;
}

export function lotCardPath(slug: string, id: string): string {
  return `/q/${slug}/card/${id}`;
}

export function lotMetadata(question: Question): Metadata {
  const path = lotPath(question.slug);
  const title = question.title;
  const description = `${question.deck} Lot ${question.lot} · ${typeLabel(question.type)}. Name a hypothetical price and see The Internet’s Price.`;
  const url = siteUrl(path);

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url,
      title: `${title} · WorthTheWeird`,
      description,
      siteName: "WorthTheWeird",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · WorthTheWeird`,
      description,
    },
  };
}

export function lotCardMetadata(question: Question): Metadata {
  const path = lotPath(question.slug);
  const title = `The Internet’s Price · Lot ${question.lot}`;
  const description = `${question.title} See how one named price sits against the crowd. Hypothetical only — nothing is for sale.`;
  const url = siteUrl(path);

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url,
      title: `${title} · WorthTheWeird`,
      description,
      siteName: "WorthTheWeird",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · WorthTheWeird`,
      description,
    },
  };
}

import type { Metadata } from "next";
import { typeLabel } from "./questions";
import { siteOrigin, siteUrl } from "./site";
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

/** Result tags stay shareable but index the lot page, not every stamp. */
export function lotCardMetadata(question: Question): Metadata {
  const path = lotPath(question.slug);
  const title = `The Internet’s Price · Lot ${question.lot}`;
  const description = `${question.title} See how one named price sits against the crowd. Hypothetical only — nothing is for sale.`;
  const url = siteUrl(path);

  return {
    title,
    description,
    robots: { index: false, follow: true },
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

export { shareHashtags, withShareHashtags } from "./share-copy";

export function websiteJsonLd(): Record<string, unknown> {
  const origin = siteOrigin();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "WorthTheWeird",
    alternateName: "The Internet’s Auction of Opinions",
    url: `${origin}/`,
    description:
      "Ridiculous questions. Serious prices. Name a hypothetical price, then see The Internet’s Price — the middle of the crowd.",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${origin}/explore?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function lotJsonLd(question: Question): Record<string, unknown> {
  const path = lotPath(question.slug);
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: question.title,
    description: `${question.deck} Lot ${question.lot} · ${typeLabel(question.type)}.`,
    url: siteUrl(path),
    isPartOf: {
      "@type": "WebSite",
      name: "WorthTheWeird",
      url: `${siteOrigin()}/`,
    },
  };
}

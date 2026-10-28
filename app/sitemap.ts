import type { MetadataRoute } from "next";
import { boardQuestions } from "@/lib/catalog";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const board = await boardQuestions();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl("/"), lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: siteUrl("/explore"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: siteUrl("/propose"), lastModified: now, changeFrequency: "weekly", priority: 0.5 },
    { url: siteUrl("/account"), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];

  const lots: MetadataRoute.Sitemap = board.map((question) => ({
    url: siteUrl(`/q/${question.slug}`),
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  return [...staticRoutes, ...lots];
}

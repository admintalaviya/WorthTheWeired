import type { MetadataRoute } from "next";
import { listPublicHandles } from "@/lib/accounts";
import { boardQuestions } from "@/lib/catalog";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [board, handles] = await Promise.all([boardQuestions(), listPublicHandles()]);
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl("/"), lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: siteUrl("/explore"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: siteUrl("/help"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: siteUrl("/propose"), lastModified: now, changeFrequency: "weekly", priority: 0.5 },
  ];

  const lots: MetadataRoute.Sitemap = board.map((question) => ({
    url: siteUrl(`/q/${question.slug}`),
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const profiles: MetadataRoute.Sitemap = handles.map((handle) => ({
    url: siteUrl(`/u/${handle}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.4,
  }));

  return [...staticRoutes, ...lots, ...profiles];
}

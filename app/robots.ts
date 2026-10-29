import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/review", "/account", "/account/verify", "/digest"],
      },
    ],
    sitemap: siteUrl("/sitemap.xml"),
  };
}

import type { MetadataRoute } from "next";
import { getPortfolio } from "@/content/load";
import { siteUrl } from "@/content/seo";

export const dynamic = "force-static";

/** The two pages: the episode itself, and the same portfolio in plain text. */
export default function sitemap(): MetadataRoute.Sitemap {
  const p = getPortfolio();
  // When the content last changed, not when the site was last built.
  const now = p.profile.lastUpdated ? new Date(p.profile.lastUpdated) : new Date();
  return [
    { url: siteUrl(p), lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: siteUrl(p, "/plain"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
  ];
}

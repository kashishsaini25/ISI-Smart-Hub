import type { MetadataRoute } from "next";
import { CATEGORIES, SITE_URL } from "@/lib/site";

// The list of pages we want Google to find
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
    // One page per category (these pages are built in SEO Part B)
    ...CATEGORIES.map((cat) => ({
      url: `${SITE_URL}/products/${cat.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
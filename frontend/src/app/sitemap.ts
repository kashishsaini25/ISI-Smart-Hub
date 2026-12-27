import type { MetadataRoute } from "next";
import { GUIDES } from "@/lib/guides";
import { productPath } from "@/lib/product-url";
import { API_URL, CATEGORIES, Product, SITE_URL } from "@/lib/site";

// Rebuild the sitemap at most once an hour
export const revalidate = 3600;

// The list of pages we want Google to find
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const pages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
    // One page per category
    ...CATEGORIES.map((cat) => ({
      url: `${SITE_URL}/products/${cat.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    // About and Contact
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    // Guides
    { url: `${SITE_URL}/guides`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    ...GUIDES.map((g) => ({
      url: `${SITE_URL}/guides/${g.slug}`,
      lastModified: new Date(g.updated),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];

  // One page per product (skipped quietly if the backend is asleep)
  try {
    const res = await fetch(`${API_URL}/products`, { next: { revalidate: 3600 } });
    if (res.ok) {
      const products: Product[] = await res.json();
      for (const p of products) {
        const path = productPath(p);
        if (path) pages.push({ url: `${SITE_URL}${path}`, lastModified: now, changeFrequency: "monthly", priority: 0.6 });
      }
    }
  } catch {
    // keep the home and category pages
  }

  return pages;
}
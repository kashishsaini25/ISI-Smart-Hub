import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Tells Google: read the whole site, but stay out of the owner panel
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
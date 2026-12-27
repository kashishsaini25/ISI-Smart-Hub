import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Send photos as AVIF/WebP: much smaller files, same quality
    formats: ["image/avif", "image/webp"],
    // Keep resized photos cached for 30 days
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  // Remove the "X-Powered-By: Next.js" header
  poweredByHeader: false,
};

export default nextConfig;
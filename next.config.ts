import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components and Partial Prefetching are create-next-app 16.5 defaults.
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Saves a round trip before the first paint: the headline is the LCP.
    inlineCss: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  transpilePackages: ["three"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

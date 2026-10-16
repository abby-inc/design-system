import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Anciennes URLs : les composants sont rangés par niveau (atomes, molécules…) comme le Figma.
  redirects() {
    return [{ source: "/composants/:slug", destination: "/atomes/:slug", permanent: true }];
  },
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

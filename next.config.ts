import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Pas de rond « N » en bas à gauche : il gêne sur les protos et les captures. Les erreurs restent affichées.
  devIndicators: false,
  // Anciennes URLs : les composants sont rangés par niveau (atomes, molécules…) comme le Figma.
  // Responsive Dialog (retirée le 21/10) : Dialog change seule de forme sous 640 px.
  redirects() {
    return [
      { source: "/composants/:slug", destination: "/atomes/:slug", permanent: true },
      { source: "/organismes/responsive-dialog", destination: "/organismes/dialog", permanent: true },
    ];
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

import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import type { NextConfig } from "next";

export default function config(phase: string): NextConfig {
  return {
    cacheComponents: true,
    partialPrefetching: true,
    // The game import tool (/dev/import, dev only) sends a whole game JSON plus its
    // cover in one server action; the 1 MB default is too small. Deployed builds keep it.
    ...(phase === PHASE_DEVELOPMENT_SERVER && { experimental: { serverActions: { bodySizeLimit: "12mb" } } }),
    turbopack: {
      rules: {
        "*.css": {
          loaders: ["@tailwindcss/turbopack"],
          as: "*.css",
        },
      },
    },
  };
}

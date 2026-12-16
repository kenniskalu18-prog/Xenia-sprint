import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false,
  // Keep visited pages in the client cache briefly so tab switching is instant. Server actions that change data revalidate it.
  experimental: { staleTimes: { dynamic: 30, static: 180 } },
  outputFileTracingIncludes: { "/media/[name]": ["./private-assets/**/*"] },
};
export default config;

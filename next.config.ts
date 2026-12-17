import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false,
  // Keep visited pages in the client cache briefly so tab switching is instant. Server actions that change data revalidate it.
  experimental: { staleTimes: { dynamic: 30, static: 180 } },
  outputFileTracingIncludes: { "/media/[name]": ["./private-assets/**/*"], "/api/file/[id]": ["./private-assets/ppt/**/*"], "/(app)/library": ["./private-assets/ppt/**/*"], "/lesson/[id]": ["./private-assets/ppt/**/*"] },
};
export default config;

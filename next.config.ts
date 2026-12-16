import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false,
  outputFileTracingIncludes: { "/media/[name]": ["./private-assets/**/*"] },
};
export default config;

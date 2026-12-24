import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false,
  // Keep visited pages in the client cache briefly so tab switching is instant. Server actions that change data revalidate it.
  experimental: { staleTimes: { dynamic: 60, static: 180 } },
  // The app lives at xeniasprint.com. Old addresses send pages there; /api (cron, payments) and the service worker stay put.
  async redirects() {
    return ["xenia-sprint.vercel.app", "xeniasprint.vercel.app"].map((host) => ({ source: "/:path((?!api/|sw\\.js).*)", has: [{ type: "host" as const, value: host }], destination: "https://xeniasprint.com/:path", permanent: false }));
  },
  // JUPEB class files are served by their own function (see app/api/deck).
  async rewrites() { return { beforeFiles: [{ source: "/api/file/jd-:rest", destination: "/api/deck/jd-:rest" }], afterFiles: [], fallback: [] }; },
  outputFileTracingIncludes: { "/api/deck/[id]": ["./private-assets/jdeck/*.pdf"], "/media/[name]": ["./private-assets/lessons/*"], "/api/file/[id]": ["./private-assets/ppt/**/*", "./private-assets/fonts/*", "./private-assets/lessons/*"], "/api/thumb/[id]": ["./private-assets/fonts/*", "./private-assets/jdeck/*.webp"], "/(app)/library": ["./private-assets/ppt/**/*"], "/lesson/[id]": ["./private-assets/ppt/**/*"], "/level": ["./private-assets/jupeb/*"], "/admin/levels": ["./private-assets/jupeb/*"] },
  outputFileTracingExcludes: { "/api/file/[id]": ["./private-assets/lessons/jp-*", "./private-assets/jdeck/**"], "/api/thumb/[id]": ["./private-assets/jdeck/*.pdf"], "/api/deck/[id]": ["./private-assets/jdeck/*.webp"] },
};
export default config;

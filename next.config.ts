import type { NextConfig } from "next";
import { readdirSync } from "node:fs";

// Netlify's server function must stay small: class files are served from beside the site (tools/netlify-assets.mjs) and the admin-only JUPEB decks are left out.
const netlify = !!process.env.NETLIFY;
// Cloudflare has no disk: private files are read from its storage (lib/assets.ts), and tools/cloudflare-build.mjs sets these values.
const cloudflare = process.env.XS_CF === "1";
const config: NextConfig = {
  ...(netlify ? { env: { XS_ASSET_ORIGIN: process.env.URL ?? "", XS_PPT_IDS: readdirSync("private-assets/ppt").map((f) => f.replace(/\.pdf$/, "")).join(",") } } : {}),
  ...(cloudflare ? { env: { XS_CF: "1", XS_PRIVATE_DIR: process.env.XS_PRIVATE_DIR ?? "", XS_PPT_IDS: process.env.XS_PPT_IDS ?? "", XS_COVERS: process.env.XS_COVERS ?? "" } } : {}),
  poweredByHeader: false,
  // Keep visited pages in the client cache briefly so tab switching is instant. Server actions that change data revalidate it.
  experimental: { staleTimes: { dynamic: 60, static: 180 } },
  // The app lives at xeniasprint.com. Old addresses send pages there; /api (cron, payments) and the service worker stay put.
  async redirects() {
    return ["xenia-sprint.vercel.app", "xeniasprint.vercel.app"].map((host) => ({ source: "/:path((?!api/|sw\\.js).*)", has: [{ type: "host" as const, value: host }], destination: "https://xeniasprint.com/:path", permanent: false }));
  },
  // JUPEB class files are served by their own function (see app/api/deck).
  async rewrites() { return { beforeFiles: [{ source: "/api/file/jd-:rest", destination: "/api/deck/jd-:rest" }], afterFiles: [], fallback: [] }; },
  // These keys are patterns: write "*" for a [param] folder, or the entry silently matches nothing.
  outputFileTracingIncludes: cloudflare ? {} : netlify ? { "/media/*": ["./private-assets/lessons/*"], "/api/file/*": ["./private-assets/fonts/*", "./private-assets/lessons/*"], "/api/thumb/*": ["./private-assets/fonts/*"], "/level": ["./private-assets/jupeb/*"], "/admin/levels": ["./private-assets/jupeb/*"] } : { "/api/deck/*": ["./private-assets/jdeck/*.pdf"], "/media/*": ["./private-assets/lessons/*"], "/api/file/*": ["./public/own/phs201a-what-physiology-is-v1.pdf", "./public/own/femoral-triangle-v3.pdf", "./public/own/brachial-roots-v3.pdf", "./public/own/ana203-epithelium-features-v3.pdf", "./public/own/ana205-l10-1-v1.pdf", "./public/own/phs203-body-fluid-compartments-1-v2.pdf", "./public/own/phs205-the-heart-structure-and-two-pumps-1-v2.pdf", "./public/own/bch201-water-the-molecule-of-life-1-v2.pdf", "./public/own/bch203-what-are-carbohydrates-1-v2.pdf", "./public/own/bch205-l1-1-v1.pdf", "./public/own/bch209-l1-1-v1.pdf", "./private-assets/ppt/**/*", "./private-assets/fonts/*", "./private-assets/lessons/*"], "/api/thumb/*": ["./private-assets/fonts/*", "./private-assets/jdeck/*.webp"], "/(app)/library": ["./private-assets/ppt/**/*"], "/lesson/*": ["./private-assets/ppt/**/*"], "/level": ["./private-assets/jupeb/*"], "/admin/levels": ["./private-assets/jupeb/*"] },
  outputFileTracingExcludes: cloudflare ? { "/*": ["./private-assets/**", "./public/**", "./*.whl", "./node_modules/sharp/**", "./node_modules/@img/**"] } : netlify ? { "/*": ["./private-assets/ppt/**", "./private-assets/jdeck/**", "./public/**"] } : { "/api/file/*": ["./private-assets/lessons/jp-*", "./private-assets/jdeck/**"], "/api/thumb/*": ["./private-assets/jdeck/*.pdf"], "/api/deck/*": ["./private-assets/jdeck/*.webp"] },
};
export default config;

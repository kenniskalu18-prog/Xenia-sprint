// Netlify only: its server function has a size limit, so large class files are copied beside the site
// under a folder whose name only the server can work out, and fetched from there.
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readdirSync } from "node:fs";

if (!process.env.NETLIFY) process.exit(0);
const secret = process.env.CRON_SECRET;
if (!secret) { console.error("Set CRON_SECRET in the Netlify environment variables (any long random text)."); process.exit(1); }
const dir = `public/xf/${createHash("sha256").update(`${secret}:files`).digest("hex").slice(0, 40)}`;
for (const [from, to] of [["private-assets/ppt", "ppt"], ["public/own", "own"]]) {
  mkdirSync(`${dir}/${to}`, { recursive: true });
  for (const f of readdirSync(from)) if (f.endsWith(".pdf")) cpSync(`${from}/${f}`, `${dir}/${to}/${f}`);
}

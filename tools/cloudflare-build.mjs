// Cloudflare build: copies the private files into the site's own storage, then builds the app for Workers.
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { copyFileSync, cpSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { availableParallelism } from "node:os";
import sharp from "sharp";

// The folder name is new on every build and worker.ts refuses every request for it, so only the server can read it.
const dir = `_private-${randomBytes(20).toString("hex")}`, out = `public/${dir}`;
const clean = () => { for (const d of readdirSync("public")) if (d.startsWith("_private-")) rmSync(`public/${d}`, { recursive: true, force: true }); };
clean();
for (const d of ["fonts", "jdeck", "jupeb", "lessons", "ppt"]) cpSync(`private-assets/${d}`, `${out}/${d}`, { recursive: true });

// Notes PDFs hold JPEG pictures, and sharp does not run on Workers, so they are made here.
mkdirSync(`${out}/pics`);
const lessons = readdirSync("private-assets/lessons").filter((f) => f.endsWith(".webp"));
const queue = [...lessons];
await Promise.all(Array.from({ length: availableParallelism() * 2 }, async () => {
  for (let f; (f = queue.pop());) await sharp(`private-assets/lessons/${f}`).flatten({ background: "#ffffff" }).resize({ width: 900, height: 900, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 78 }).toFile(`${out}/pics/${f.replace(/\.webp$/, ".jpg")}`);
}));

// Pages never change between visits; the browser may keep build files for a year.
copyFileSync("tools/cloudflare-headers.txt", "public/_headers");
const env = {
  // Public values only. Secret keys are set in the Cloudflare dashboard.
  NEXT_PUBLIC_SUPABASE_URL: "https://tqazuypqnjlpjgbmicli.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_aummOjY-ADd8G6-4mUtHJw_ErnxbBGA",
  ...process.env,
  XS_CF: "1", XS_PRIVATE_DIR: dir,
  XS_PPT_IDS: readdirSync("private-assets/ppt").map((f) => f.replace(/\.pdf$/, "")).join(","),
  XS_COVERS: lessons.filter((f) => f.startsWith("sc-")).map((f) => f.replace(/\.webp$/, "")).join(","),
};
if (!env.NEXT_PUBLIC_VAPID_PUBLIC_KEY) console.warn("\nNEXT_PUBLIC_VAPID_PUBLIC_KEY is not set for this build: phone notifications will be off.\n");
const r = spawnSync("npx", ["opennextjs-cloudflare", "build"], { stdio: "inherit", env });
rmSync("public/_headers", { force: true }); clean();
process.exit(r.status ?? 1);

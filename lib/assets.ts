import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";

/** Cloudflare has no disk, so private files are read from the site's own storage, under a folder that worker.ts never lets anyone open from outside. */
const onCloudflare = process.env.XS_CF === "1";
async function stored(file: string): Promise<Buffer> {
  const { getCloudflareContext } = await import("@opennextjs/cloudflare");
  const { ASSETS } = getCloudflareContext().env as unknown as { ASSETS: { fetch(url: string): Promise<Response> } };
  const r = await ASSETS.fetch(`https://assets.local/${file.split("/").map(encodeURIComponent).join("/")}`);
  if (!r.ok) { await r.body?.cancel(); throw new Error(`file ${file} ${r.status}`); }
  return Buffer.from(await r.arrayBuffer());
}

/** A file under private-assets/, for example "fonts/hand.ttf". Throws when it is missing.
 *  The build is told not to guess these paths (it would pack the whole project), so a new folder must be listed in next.config.ts. */
export const readPrivate = (file: string): Promise<Buffer> =>
  onCloudflare ? stored(`${process.env.XS_PRIVATE_DIR}/${file}`) : readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), "private-assets", file));

/** A file under public/, read by the server itself. */
export async function readPublic(file: string, origin: string): Promise<ArrayBuffer> {
  if (onCloudflare) { const b = await stored(file); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer; }
  const r = await fetch(`${origin}/${file}`); if (!r.ok) throw new Error(`file ${file} ${r.status}`);
  return r.arrayBuffer();
}

/** A lesson picture as a JPEG for the notes PDFs. Cloudflare cannot run sharp, so tools/cloudflare-build.mjs makes these beforehand. */
export async function lessonJpeg(name: string): Promise<Buffer> {
  if (process.env.XS_CF === "1") return stored(`${process.env.XS_PRIVATE_DIR}/pics/${name}.jpg`);
  const sharp = (await import("sharp")).default;
  return sharp(await readPrivate(`lessons/${name}.webp`)).flatten({ background: "#ffffff" }).resize({ width: 900, height: 900, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 78 }).toBuffer();
}

/** A class file from disk or, where the server is too small to carry them (Netlify), from the hidden folder beside the site. */
export async function readAsset(kind: "ppt" | "own", name: string): Promise<Buffer> {
  if (onCloudflare) return kind === "ppt" ? readPrivate(`ppt/${name}`) : stored(`own/${name}`);
  const base = process.env.XS_ASSET_ORIGIN;
  if (!base) return readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), kind === "ppt" ? "private-assets/ppt" : "public/own", name));
  const token = createHash("sha256").update(`${process.env.CRON_SECRET}:files`).digest("hex").slice(0, 40);
  const r = await fetch(`${base}/xf/${token}/${kind}/${encodeURIComponent(name)}`, { cache: "no-store" });
  if (!r.ok) throw new Error(`file ${kind}/${name} ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}

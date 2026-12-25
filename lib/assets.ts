import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";

/** A class file from disk or, where the server is too small to carry them (Netlify), from the hidden folder beside the site. */
export async function readAsset(kind: "ppt" | "own", name: string): Promise<Buffer> {
  const base = process.env.XS_ASSET_ORIGIN;
  if (!base) return readFile(path.join(process.cwd(), kind === "ppt" ? "private-assets/ppt" : "public/own", name));
  const token = createHash("sha256").update(`${process.env.CRON_SECRET}:files`).digest("hex").slice(0, 40);
  const r = await fetch(`${base}/xf/${token}/${kind}/${encodeURIComponent(name)}`, { cache: "no-store" });
  if (!r.ok) throw new Error(`file ${kind}/${name} ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}

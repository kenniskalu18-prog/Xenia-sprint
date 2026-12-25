import { unstable_cache } from "next/cache";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { driveId } from "@/lib/driveCopies";

/** PowerPoint decks converted to PDF ahead of time live in private-assets/ppt/<id>.pdf. */
export const convertedPath = (id: string) => join(process.cwd(), "private-assets", "ppt", `${id}.pdf`);
export const hasConverted = (id: string) => /^[A-Za-z0-9_-]{10,80}$/.test(id) && (existsSync(convertedPath(id)) || (process.env.XS_PPT_IDS ?? "").split(",").includes(id));

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
/** Can an anonymous visitor download this Drive file? Only a clear "no" returns false; any doubt (network, throttling) counts as yes. */
/** The reader opens PDFs only. A PowerPoint or Word file would show up as "not available", so it counts as not openable. */
async function isPdf(r: Response): Promise<boolean> {
  try {
    const rd = r.body?.getReader(); if (!rd) return true;
    const { value } = await rd.read(); rd.cancel().catch(() => {});
    if (!value || value.length < 4) return true;
    return String.fromCharCode(value[0], value[1], value[2], value[3]) === "%PDF";
  } catch { return true; }
}
async function check(id: string): Promise<boolean> {
  try {
    const r = await fetch(`https://drive.usercontent.google.com/download?id=${driveId(id)}&export=download&confirm=t`, { headers: { "User-Agent": UA, Range: "bytes=0-4" }, redirect: "follow", signal: AbortSignal.timeout(8000) });
    if (r.status === 404 || r.status === 403 || r.status === 401) { r.body?.cancel().catch(() => {}); return false; }
    if (r.status >= 500 || r.status === 429) { r.body?.cancel().catch(() => {}); return true; }
    const html = (r.headers.get("content-type") ?? "").includes("text/html");
    if (!html) return await isPdf(r);
    const text = (await r.text()).slice(0, 20000);
    if (!(text.includes("download-form") || text.includes("uc-download-link"))) return false;
    // Large files come behind Drive's virus-scan page: follow it and look at the file itself.
    const m = text.match(/<form[^>]*id="download-form"[^>]*action="([^"]+)"/);
    if (!m) return true;
    const inputs = [...text.matchAll(/<input[^>]*type="hidden"[^>]*name="([^"]+)"[^>]*value="([^"]*)"/g)];
    const q = new URLSearchParams(inputs.map((x) => [x[1], x[2].replace(/&amp;/g, "&")] as [string, string]));
    const cookie = (r.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
    const r2 = await fetch(m[1].replace(/&amp;/g, "&") + (m[1].includes("?") ? "&" : "?") + q.toString(), { headers: { "User-Agent": UA, Range: "bytes=0-4", ...(cookie ? { Cookie: cookie } : {}) }, redirect: "follow", signal: AbortSignal.timeout(8000) });
    if ((r2.headers.get("content-type") ?? "").includes("text/html")) { r2.body?.cancel().catch(() => {}); return true; }
    return await isPdf(r2);
  } catch { return true; }
}
const cached = unstable_cache(async (id: string) => check(id), ["drive-open-v4"], { revalidate: 3600 });

/** Files that cannot be opened by any route: this PowerPoint is corrupt, so neither Drive nor a converter can read it. Its topic is covered by the femoral triangle, sheath and canal deck. */
const KNOWN_BAD = new Set(["1AdYKFdlbm3-bKWdr4ckhocLzrIP09Mgr"]);
/** Hand-written class notebooks (rewritten as the app's own slides), and atlases that would not open for learners, hidden at the owner's request (Rohen and Netter). All hidden at the owner's request. */
export const HIDDEN = new Set(["10CdTLAE9M2RF0zfOKQA8wqSdfU4wXoJV", "1bp_ER7W8cADablhLUIdo3B8eBoHD-7_1", "1thnGclo_lhcKX-TEUoRdcsHA-IZ1VRlT", "1LKdOfZRtxCNVOItZ_O__5SYjre7dusnt"]);
export async function blockedIds(ids: string[]): Promise<Set<string>> {
  return new Set(ids.filter((id) => HIDDEN.has(id) || (KNOWN_BAD.has(id) && !hasConverted(id))));
}

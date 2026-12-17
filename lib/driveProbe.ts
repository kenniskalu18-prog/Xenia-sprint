import { unstable_cache } from "next/cache";
import { driveId } from "@/lib/driveCopies";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
/** Can an anonymous visitor download this Drive file? Only a clear "no" returns false; any doubt (network, throttling) counts as yes. */
async function check(id: string): Promise<boolean> {
  try {
    const r = await fetch(`https://drive.usercontent.google.com/download?id=${driveId(id)}&export=download&confirm=t`, { headers: { "User-Agent": UA, Range: "bytes=0-0" }, redirect: "follow", signal: AbortSignal.timeout(8000) });
    if (r.status === 404 || r.status === 403 || r.status === 401) { r.body?.cancel().catch(() => {}); return false; }
    if (r.status >= 500 || r.status === 429) { r.body?.cancel().catch(() => {}); return true; }
    const html = (r.headers.get("content-type") ?? "").includes("text/html");
    if (!html) { r.body?.cancel().catch(() => {}); return true; }
    const text = (await r.text()).slice(0, 20000);
    return !/request access|you need access|need permission|does not exist|sign in|can.t be found/i.test(text);
  } catch { return true; }
}
const cached = unstable_cache(async (id: string) => check(id), ["drive-open-v2"], { revalidate: 3600 });

/** Returns the ids that visitors cannot open. */
export async function blockedIds(ids: string[]): Promise<Set<string>> {
  const out = new Set<string>(); const list = [...new Set(ids)];
  for (let i = 0; i < list.length; i += 16) await Promise.all(list.slice(i, i + 16).map(async (id) => { if (!(await cached(id))) out.add(id); }));
  return out;
}

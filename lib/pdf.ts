/* eslint-disable @typescript-eslint/no-explicit-any */
let lib: Promise<any> | null = null;
export function pdfjs(): Promise<any> {
  return (lib ??= import("pdfjs-dist/legacy/build/pdf.mjs").then((m: any) => { m.GlobalWorkerOptions.workerSrc = "/pdf/worker.mjs"; return m; }));
}
export type Prog = { loaded: number; total: number };
/** Streams only the parts of the file that are needed (used for covers). */
export async function openPdf(id: string, onProgress?: (p: Prog) => void): Promise<any> {
  const m = await pdfjs();
  const task = m.getDocument({ url: `/api/file/${id}`, rangeChunkSize: 262144, disableAutoFetch: true });
  if (onProgress) task.onProgress = (p: Prog) => onProgress({ loaded: p.loaded, total: p.total || 0 });
  return task.promise;
}
const CACHE = "xs-files-v1";
async function fromCache(id: string): Promise<any | null> {
  try {
    const hit = await (await caches.open(CACHE)).match(`/api/file/${id}`); if (!hit) return null;
    const m = await pdfjs();
    return await m.getDocument({ url: URL.createObjectURL(await hit.blob()), rangeChunkSize: 262144, disableAutoFetch: true }).promise;
  } catch { return null; }
}
/**
 * Opens a file for reading. The service worker downloads it (in parallel pieces, and it keeps going if the reader is closed),
 * saves it on this device, and every later open is instant and works offline.
 */
export async function openPdfFull(id: string, onProgress: (p: Prog) => void): Promise<any> {
  const cached = await fromCache(id); if (cached) return cached;
  let sw: ServiceWorker | null = null;
  try { if ("serviceWorker" in navigator) { const reg = await Promise.race([navigator.serviceWorker.ready, new Promise<null>((r) => setTimeout(() => r(null), 2500))]); sw = reg?.active ?? null; } } catch { /* no worker */ }
  if (sw) {
    const doc = await new Promise<any>((resolve, reject) => {
      const on = (e: MessageEvent) => {
        const d = e.data; if (!d || d.id !== id) return;
        if (d.type === "progress") onProgress({ loaded: d.loaded, total: d.total });
        else if (d.type === "done") { navigator.serviceWorker.removeEventListener("message", on); fromCache(id).then((x) => (x ? resolve(x) : reject(new Error("cache"))), reject); }
        else if (d.type === "fail") { navigator.serviceWorker.removeEventListener("message", on); resolve(null); }
      };
      navigator.serviceWorker.addEventListener("message", on);
      sw!.postMessage({ type: "get", id });
    });
    if (doc) return doc;
  }
  return openPdf(id, onProgress);
}

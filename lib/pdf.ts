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
const CACHE = "xs-files-v1"; const BIG = 45 * 1024 * 1024;
/** Opens a file for reading. The whole file is saved on this device, so the next time it opens at once. Very large books are streamed by page instead. */
export async function openPdfFull(id: string, onProgress: (p: Prog) => void): Promise<any> {
  const m = await pdfjs(); const url = `/api/file/${id}`;
  let cache: Cache | null = null;
  try { cache = await caches.open(CACHE); const hit = await cache.match(url); if (hit) return m.getDocument({ data: new Uint8Array(await hit.arrayBuffer()) }).promise; } catch { /* no cache available */ }
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`file ${res.status}`);
  const total = Number(res.headers.get("content-length")) || 0;
  if (total > BIG) { res.body.cancel().catch(() => {}); return openPdf(id, onProgress); }
  const reader = res.body.getReader(); const parts: Uint8Array[] = []; let loaded = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); loaded += value.length; onProgress({ loaded, total }); }
  const blob = new Blob(parts as BlobPart[], { type: "application/pdf" });
  if (cache) { try { await cache.put(url, new Response(blob, { headers: { "Content-Type": "application/pdf" } })); } catch { /* storage full */ } }
  return m.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
let lib: Promise<any> | null = null;
export function pdfjs(): Promise<any> {
  return (lib ??= import("pdfjs-dist/legacy/build/pdf.mjs").then((m: any) => { m.GlobalWorkerOptions.workerSrc = "/pdf/worker.mjs"; return m; }));
}
export async function openPdf(id: string): Promise<any> {
  const m = await pdfjs();
  return m.getDocument({ url: `/api/file/${id}`, rangeChunkSize: 262144, disableAutoFetch: true }).promise;
}

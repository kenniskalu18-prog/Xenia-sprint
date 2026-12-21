import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

/** Written notes made from a section's own text: a cover, an intro, up to three pages of key facts and a recap. */
export type NoteData = { module: string; lesson: string; title: string; intro: string; facts: [string, string][] };

const MAP: Record<string, string> = { "\u2013": "-", "\u2014": "-", "\u2018": "'", "\u2019": "'", "\u201c": '"', "\u201d": '"', "\u2192": "->", "\u2190": "<-", "\u03bc": "u", "\u03b1": "alpha", "\u03b2": "beta", "\u03b3": "gamma", "\u03b4": "delta", "\u0394": "Delta", "\u2265": ">=", "\u2264": "<=", "\u00b1": "+/-", "\u2212": "-", "\u2022": "-", "\u2026": "...", "\u2082": "2", "\u2083": "3", "\u2084": "4", "\u207a": "+", "\u207b": "-", "\u00b2": "2", "\u00b3": "3", "\u2248": "~", "\u00d7": "x", "\u03ba": "kappa", "\u03c9": "omega", "\u03c4": "tau", "\u03c3": "sigma", "\u03c0": "pi" };
const clean = (s: string) => s.replace(/[^\x20-\x7e\xa0-\xff]/g, (c) => MAP[c] ?? "").replace(/\*\*|__|`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\s+/g, " ").trim();

/** Pulls an intro and key facts out of a section body, whatever shape it has. */
export function parseBody(title: string, body: string, summary = ""): { intro: string; facts: [string, string][] } {
  const lines = (body || "").replace(/\r/g, "").split("\n").map((l) => l.trim()).filter(Boolean);
  const facts: [string, string][] = []; const paras: string[] = [];
  for (const l of lines) {
    const b = l.match(/^[-*•]\s+(.*)$/) ?? l.match(/^\d+[.)]\s+(.*)$/);
    if (b) {
      const t = b[1]; const kv = t.match(/^\*\*(.+?)\*\*\s*[:\u2013-]\s*(.+)$/) ?? t.match(/^([^:]{2,48}):\s+(.+)$/);
      if (kv) facts.push([clean(kv[1]), clean(kv[2])]);
      else { const c = clean(t); const m = c.match(/^(.{4,48}?)\s+(?:is|are|means|refers to|=)\s+(.+)$/i); facts.push(m ? [m[1], m[2]] : [c.split(/[,;.]/)[0].slice(0, 44), c]); }
    } else if (!l.startsWith("#") && !/^\|/.test(l)) paras.push(clean(l));
  }
  if (facts.length < 4) {
    for (const p of paras) for (const s of p.split(/(?<=[.!?])\s+/)) { if (s.length > 40 && s.length < 220 && facts.length < 9) { const m = s.match(/^(.{4,48}?)\s+(?:is|are|means|refers to|causes|forms|contains)\s+(.+)$/i); facts.push(m ? [m[1], m[2].replace(/\.$/, "")] : [s.split(/[,;]/)[0].slice(0, 44), s]); } }
  }
  const intro = clean(summary) || paras.find((p) => p.length > 30) || `Key points on ${title}.`;
  const seen = new Set<string>();
  const out = facts.filter(([a, b]) => a && b && !seen.has(a.toLowerCase()) && seen.add(a.toLowerCase())).slice(0, 9);
  return { intro: intro.length > 260 ? intro.slice(0, 257).replace(/\s+\S*$/, "") + "..." : intro, facts: out };
}

const PAL: Record<string, [number, number, number]> = { ANA: [0.55, 0.36, 0.85], PHS: [0.9, 0.45, 0.4], BCH: [0.12, 0.45, 0.85] };
function wrap(t: string, f: PDFFont, size: number, w: number) {
  const out: string[] = []; let cur = "";
  for (const word of t.split(" ")) { const n = cur ? cur + " " + word : word; if (f.widthOfTextAtSize(n, size) > w && cur) { out.push(cur); cur = word; } else cur = n; }
  if (cur) out.push(cur); return out;
}

export async function notesPdf(d: NoteData): Promise<Uint8Array> {
  const doc = await PDFDocument.create(); const reg = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const W = 960, H = 540; const acc = rgb(...(PAL[d.module.slice(0, 3).toUpperCase()] ?? PAL.BCH)); const ink = rgb(0.07, 0.07, 0.09), grey = rgb(0.35, 0.35, 0.4);
  const title = clean(d.title), lesson = clean(d.lesson), facts = d.facts.map(([a, b]) => [clean(a), clean(b)] as [string, string]);
  const pages = 2 + Math.ceil(facts.length / 3) + 1; let n = 0;
  const base = (): PDFPage => { const p = doc.addPage([W, H]); n++; p.drawRectangle({ x: 0, y: H - 14, width: W, height: 14, color: acc }); p.drawText(`${d.module}  |  ${lesson}`.slice(0, 80), { x: 48, y: 26, size: 12, font: reg, color: grey }); const t = `${n} / ${pages}`; p.drawText(t, { x: W - 48 - reg.widthOfTextAtSize(t, 12), y: 26, size: 12, font: reg, color: grey }); return p; };
  const head = (p: PDFPage) => { let sz = 26; while (sz > 16 && bold.widthOfTextAtSize(title, sz) > W - 96) sz--; p.drawText(title, { x: 48, y: H - 72, size: sz, font: bold, color: ink }); };
  // cover
  { const p = doc.addPage([W, H]); n++; p.drawRectangle({ x: 0, y: 0, width: W, height: H, color: rgb(0.96, 0.96, 0.98) }); p.drawRectangle({ x: 0, y: H - 14, width: W, height: 14, color: acc }); p.drawRectangle({ x: 56, y: H - 175, width: 100, height: 9, color: rgb(1, 0.78, 0) });
    p.drawText(`${d.module}  |  ${lesson}`.toUpperCase().slice(0, 84), { x: 56, y: H - 140, size: 15, font: bold, color: acc });
    let y = H - 250; for (const l of wrap(title, bold, 48, W - 112).slice(0, 4)) { p.drawText(l, { x: 56, y, size: 48, font: bold, color: ink }); y -= 58; }
    p.drawText("Xenia Sprint  |  AI-written study notes. Not verified by the lecturer.", { x: 56, y: 52, size: 13, font: reg, color: grey }); }
  { const p = base(); head(p); let y = H - 150; for (const l of wrap(clean(d.intro), reg, 26, W - 96)) { p.drawText(l, { x: 48, y, size: 26, font: reg, color: ink }); y -= 40; } }
  for (let i = 0; i < facts.length; i += 3) {
    const p = base(); head(p); let y = H - 135;
    for (const [a, b] of facts.slice(i, i + 3)) { p.drawRectangle({ x: 48, y: y - 6, width: 8, height: 26, color: acc }); p.drawText(a.slice(0, 60), { x: 70, y, size: 22, font: bold, color: ink }); y -= 30; for (const l of wrap(b, reg, 19, W - 140).slice(0, 3)) { p.drawText(l, { x: 70, y, size: 19, font: reg, color: grey }); y -= 27; } y -= 22; }
  }
  { const p = base(); head(p); p.drawText("REMEMBER", { x: 48, y: H - 115, size: 20, font: bold, color: acc }); let y = H - 165; for (const [a] of facts.slice(0, 8)) { p.drawText("- " + a.slice(0, 64), { x: 70, y, size: 21, font: bold, color: ink }); y -= 40; } }
  return doc.save();
}

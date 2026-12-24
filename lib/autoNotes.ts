/** Shapes a section's text into a title, intro and key facts. */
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

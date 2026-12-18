// Ports of the server's text helpers (_nz, _nzs, _words, _near_answer) so offline answers are marked the same way.
export const nz = (t: string) => (t ?? "").toLowerCase().replace(/\b(the|a|an)\b/g, "").replace(/[^a-z0-9]/g, "");
export const nzs = (t: string) => nz((t ?? "").toLowerCase().replace(/\b(nerve|artery|vein|muscle|ligament|bone|joint|fossa|canal|region|plane|axis|movement)\b/g, ""));
const STOP = new Set(["the", "an", "of", "and", "in", "to", "is", "are"]);
const words = (t: string) => (t ?? "").toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 2 && !STOP.has(w));
const like = (a: string, w: string) => a === w || (a.length >= 6 && w.length >= 6 && a.slice(0, 6) === w.slice(0, 6));
export function nearAnswer(k: string, r: string): boolean {
  const kw = words(k), rw = words(r);
  if (!rw.length || !kw.length) return false;
  for (const w of rw) if (!kw.some((a) => like(a, w))) return false;
  const hit = kw.filter((a) => rw.some((b) => like(a, b))).length;
  if (kw.length === 1) return hit === 1;
  const main = kw.reduce((m, a) => (a.length > m.length ? a : m), "");
  if (kw.length <= 3 && main.length >= 5 && rw.some((b) => like(main, b))) return true;
  return hit / kw.length >= 0.6;
}

/** Keyword marking: every word of the key is present, a few extra words are fine, a negation fails. */
export function hasKeywords(k: string, r: string): boolean {
  const kw = words(k), rw = words(r);
  if (!kw.length || !rw.length) return false;
  if (/\b(not|no|never|non|without|cannot)\b|n't/i.test(r)) return false;
  if (!kw.every((a) => rw.some((b) => like(a, b)))) return false;
  return rw.filter((b) => !kw.some((a) => like(a, b))).length <= 3;
}

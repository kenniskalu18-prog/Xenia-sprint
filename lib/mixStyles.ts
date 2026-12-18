/** Interleave questions by style (mcq, fill, type, match ...) so the same style never runs for long. Styles take turns in a random order until a style runs out. */
export function mixStyles<T extends { qtype?: string | null }>(list: T[], n: number): T[] {
  const by = new Map<string, T[]>();
  for (const q of list) { const k = q.qtype || "mcq"; (by.get(k) ?? by.set(k, []).get(k)!).push(q); }
  const lanes = [...by.values()].sort(() => Math.random() - 0.5);
  const out: T[] = [];
  while (out.length < n && lanes.some((l) => l.length)) for (const l of lanes) { const q = l.shift(); if (q && out.length < n) out.push(q); }
  return out;
}

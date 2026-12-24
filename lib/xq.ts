/** Question styles beyond best-of-N. Answers are checked on the server (grade_x); the client only collects a response. */
export type XType = "mcq" | "multi" | "tfset" | "match" | "type" | "fill" | "order" | "sort" | "explain";
export type XPayload = { items?: string[]; left?: string[]; right?: string[]; buckets?: string[]; text?: string; bank?: string[]; hint?: string };
export type XQ = { id: string; qtype?: string; payload?: XPayload | null };

export const isX = (q: { qtype?: string }) => !!q.qtype && q.qtype !== "mcq";

/** Short instruction shown above the answer area. */
export const X_PROMPT: Record<string, string> = {
  multi: "Select all that apply",
  tfset: "Mark each statement true or false",
  match: "Match the pairs",
  type: "Type your answer",
  explain: "Explain your answer",
  fill: "Fill in the blanks",
  order: "Put these in the correct order",
  sort: "Sort each item into the right group",
};

/** Time allowed, as a multiple of the base seconds a learner chose, so longer styles get longer. */
export function timeFactor(q: { qtype?: string; kind?: string; payload?: XPayload | null; options?: unknown[] }): number {
  const n = (q.payload?.items?.length ?? q.payload?.left?.length ?? 0);
  switch (q.qtype) {
    case "multi": return 1.6;
    case "tfset": return 1 + 0.25 * n;
    case "match": return 1.5 + 0.2 * n;
    case "type": return 2;
    case "explain": return 5;
    case "fill": return 1.6;
    case "order": return 1.4 + 0.2 * n;
    case "sort": return 1 + 0.25 * n;
    default: return q.kind === "clinical" ? 1.5 : (q.options?.length === 2 ? 0.6 : 1);
  }
}

export function xInit(q: XQ): unknown {
  const p = q.payload ?? {};
  switch (q.qtype) {
    case "multi": return [] as number[];
    case "tfset": return (p.items ?? []).map(() => null) as (boolean | null)[];
    case "match": return (p.left ?? []).map(() => -1) as number[];
    case "type": case "explain": return "";
    case "fill": return ((p.text ?? "").match(/___/g) ?? []).map(() => "") as string[];
    case "order": return [] as number[];
    case "sort": return (p.items ?? []).map(() => -1) as number[];
    default: return null;
  }
}

/** A response left over from the previous question must never reach this question's renderer. */
export function xSafe(q: XQ, v: unknown): unknown {
  const init = xInit(q);
  if (Array.isArray(init)) return Array.isArray(v) && (q.qtype === "multi" || q.qtype === "order" || v.length === init.length) ? v : init;
  if (typeof init === "string") return typeof v === "string" ? v : init;
  return v;
}

/** Whether the learner has given enough of an answer to press Check. */
export function xReady(q: XQ, raw: unknown): boolean {
  const v = xSafe(q, raw);
  switch (q.qtype) {
    case "multi": return (v as number[]).length > 0;
    case "tfset": return (v as (boolean | null)[]).every((x) => x !== null);
    case "match": return (v as number[]).every((x) => x >= 0);
    case "type": case "explain": return String(v ?? "").trim().length > 0;
    case "fill": return (v as string[]).every((x) => x.length > 0);
    case "order": return (v as number[]).length === (q.payload?.items?.length ?? -1);
    case "sort": return (v as number[]).every((x) => x >= 0);
    default: return false;
  }
}

/** The right answer written out in words, for the review list. */
export function xAnswerText(q: XQ, key: unknown): string {
  const p = q.payload ?? {};
  const k = Array.isArray(key) ? (key as unknown[]) : [];
  switch (q.qtype) {
    case "multi": return (k as number[]).map((i) => p.items?.[i]).filter(Boolean).join("; ");
    case "tfset": return (k as boolean[]).map((b, i) => `${p.items?.[i]}: ${b ? "True" : "False"}`).join("; ");
    case "match": return (k as number[]).map((r, i) => `${p.left?.[i]} = ${p.right?.[r]}`).join("; ");
    case "type": return String(k[0] ?? "");
    case "explain": return "see the model answer";
    case "fill": return (k as string[]).join(", ");
    case "order": return (k as number[]).map((i) => p.items?.[i]).join(" > ");
    case "sort": return (k as number[]).map((b, i) => `${p.items?.[i]}: ${p.buckets?.[b]}`).join("; ");
    default: return "";
  }
}

/** Options that point at each other ("A and B only", "All of the above") must stay in the written order. */
export const keepOrder = (opts: { text: string }[]) => opts.some((o) => /(all|none|both|neither) of (the )?(above|these|them)|^\s*[a-e]\s*(and|&|,)\s*[a-e]\b/i.test(o.text));

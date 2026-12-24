"use client";
import { useMemo, useState } from "react";
import { X_PROMPT, xSafe, type XQ } from "@/lib/xq";
import { useDictation } from "@/lib/useDictation";
import { Icon } from "@/components/Icons";

export type XResult = { correct: boolean; key: unknown } | null;
type Props = { q: XQ; value: unknown; onChange: (v: unknown) => void; locked: boolean; result: XResult };

const HUES = [210, 280, 28, 340, 160, 50];
const pair = (i: number) => ({ borderColor: `hsl(${HUES[i % HUES.length]} 70% 55%)`, background: `hsl(${HUES[i % HUES.length]} 80% 55% / .16)` });
const base = "rounded-2xl border-2 border-b-4 p-3 font-bold text-left";
const idle = "border-line hover:bg-snow";
const sel = "border-info bg-info-soft text-info-dark";
const good = "opt-ok";
const badc = "opt-bad";
const Tick = ({ on, ok, bad }: { on: boolean; ok?: boolean; bad?: boolean }) => (
  <span aria-hidden className={`grid place-items-center size-6 rounded-md border-2 text-xs font-black shrink-0 ${ok ? "border-ok bg-ok text-white" : bad ? "border-bad bg-bad text-white" : on ? "border-info bg-info text-white" : "border-line text-muted"}`}>{ok ? "✓" : bad ? "✗" : on ? "✓" : ""}</span>);

/** Shuffled but stable display order for a question's list. */
function useOrder(n: number, seed: string, keep = false) {
  return useMemo(() => {
    const a = Array.from({ length: n }, (_, i) => i); if (keep) return a;
    let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) | 0;
    for (let i = a.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) | 0; const j = Math.abs(h) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }, [n, seed, keep]);
}

function Multi({ q, value, onChange, locked, result }: Props) {
  const items = q.payload?.items ?? []; const v = value as number[]; const key = (result?.key as number[] | undefined) ?? [];
  return (<div className="space-y-3">{items.map((t, i) => { const on = v.includes(i); const k = key.includes(i); const ok = locked && result && on && k; const bad = locked && result && on && !k; const miss = locked && result && !on && k; return (
    <button key={i} type="button" disabled={locked} aria-pressed={on} onClick={() => onChange(on ? v.filter((x) => x !== i) : [...v, i])} className={`${base} w-full flex items-center gap-3 ${ok || miss ? good : bad ? badc : on ? sel : idle}`}>
      <Tick on={on} ok={!!ok || !!miss} bad={!!bad} /><span className="flex-1">{t}</span></button>); })}</div>);
}

function TfSet({ q, value, onChange, locked, result }: Props) {
  const items = q.payload?.items ?? []; const v = value as (boolean | null)[]; const key = (result?.key as boolean[] | undefined) ?? [];
  return (<div className="space-y-3">{items.map((t, i) => { const right = locked && result ? v[i] === key[i] : null; return (
    <div key={i} className={`rounded-2xl border-2 p-3 space-y-2 ${right === true ? "border-ok" : right === false ? "border-bad" : "border-line"}`}>
      <p className="font-bold leading-snug">{t}</p>
      <div className="grid grid-cols-2 gap-2">{[true, false].map((b) => { const on = v[i] === b; const isKey = locked && result && key[i] === b; const wrong = locked && result && on && !isKey; return (
        <button key={String(b)} type="button" disabled={locked} aria-pressed={on} onClick={() => onChange(v.map((x, j) => (j === i ? b : x)))} className={`rounded-xl border-2 border-b-4 py-2 font-black text-sm ${isKey ? good : wrong ? badc : on ? sel : idle}`}>{b ? "True" : "False"}</button>); })}</div>
    </div>); })}</div>);
}

function Match({ q, value, onChange, locked, result }: Props) {
  const left = q.payload?.left ?? []; const right = q.payload?.right ?? []; const v = value as number[]; const key = (result?.key as number[] | undefined) ?? [];
  const order = useOrder(right.length, q.id);
  // The left item waiting for its partner is remembered on the value array's side: a length-matching sentinel index stored in a data attribute-free way.
  const [pend, setPend] = usePend(q.id);
  const owner = (r: number) => v.indexOf(r);
  const tapLeft = (i: number) => { if (locked) return; if (v[i] >= 0) { onChange(v.map((x, j) => (j === i ? -1 : x))); setPend(i); } else setPend(pend === i ? null : i); };
  const tapRight = (r: number) => { if (locked) return; const o = owner(r); if (o >= 0 && pend === null) { onChange(v.map((x, j) => (j === o ? -1 : x))); return; } if (pend === null) return; onChange(v.map((x, j) => (j === pend ? r : o >= 0 && j === o ? -1 : x))); setPend(null); };
  return (<div className="grid grid-cols-2 gap-3">
    <div className="space-y-3">{left.map((t, i) => { const paired = v[i] >= 0; const st = paired ? pair(i) : undefined; const wrong = locked && result && paired && v[i] !== key[i]; const right_ = locked && result && paired && v[i] === key[i]; return (
      <button key={i} type="button" disabled={locked} onClick={() => tapLeft(i)} style={st} className={`${base} w-full min-h-14 text-sm ${right_ ? good : wrong ? badc : paired ? "" : pend === i ? sel : idle}`}>{t}</button>); })}</div>
    <div className="space-y-3">{order.map((r) => { const o = owner(r); const st = o >= 0 ? pair(o) : undefined; const wrong = locked && result && o >= 0 && key[o] !== r; const right_ = locked && result && o >= 0 && key[o] === r; return (
      <button key={r} type="button" disabled={locked} onClick={() => tapRight(r)} style={st} className={`${base} w-full min-h-14 text-sm ${right_ ? good : wrong ? badc : o >= 0 ? "" : idle}`}>{right[r]}</button>); })}</div>
    {locked && result && !result.correct && <p className="col-span-2 text-sm font-bold text-muted">Correct pairs: {left.map((t, i) => `${t} = ${right[key[i]]}`).join("; ")}</p>}
  </div>);
}
function usePend(id: string): [number | null, (n: number | null) => void] { const [s, set] = useState<{ id: string; n: number | null }>({ id, n: null }); return [s.id === id ? s.n : null, (n) => set({ id, n })]; }

function MicButton({ d }: { d: ReturnType<typeof useDictation> }) {
  return (<div className="space-y-1">
    <button type="button" aria-pressed={d.on} onClick={d.toggle} className={`w-full flex items-center justify-center gap-2 rounded-2xl border-2 border-b-4 py-3 font-black ${d.on ? "border-info bg-info text-white" : "border-line text-info hover:bg-snow"}`}>
      <Icon name="mic" size={20} />{d.on ? "Listening. Tap to stop" : "Speak your answer"}</button>
    {d.msg && <p role="status" className="text-sm font-bold text-muted">{d.msg}</p>}
  </div>);
}

function TypeIn({ q, value, onChange, locked, result }: Props) {
  const key = (result?.key as string[] | undefined) ?? [];
  const d = useDictation(String(value ?? ""), onChange, locked);
  return (<div className="space-y-2">
    <input type="text" className={`input w-full !text-lg font-bold select-text ${locked && result ? (result.correct ? "!border-ok" : "!border-bad") : ""}`} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="done" disabled={locked} value={String(value ?? "")} onChange={(e) => { d.stop(); onChange(e.target.value); }} placeholder="Type here" aria-label="Your answer" />
    {!locked && <MicButton d={d} />}
    {q.payload?.hint && !locked && <p className="text-sm font-bold text-muted">{q.payload.hint}</p>}
    {locked && result && !result.correct && key[0] && <p className="text-sm font-black text-ok-dark">Answer: {key[0]}</p>}
  </div>);
}

/** A theory answer in the learner's own words, typed or spoken. */
function Explain({ q, value, onChange, locked, result }: Props) {
  const d = useDictation(String(value ?? ""), onChange, locked);
  return (<div className="space-y-2">
    <textarea rows={5} className={`input w-full !text-base font-bold leading-relaxed select-text ${locked && result ? (result.correct ? "!border-ok" : "!border-bad") : ""}`} style={{ WebkitUserSelect: "text" }} disabled={locked} value={String(value ?? "")} onChange={(e) => { d.stop(); onChange(e.target.value); }} placeholder={q.payload?.hint ?? "Explain in your own words"} aria-label="Your answer" />
    {!locked && <MicButton d={d} />}
  </div>);
}

function Fill({ q, value, onChange, locked, result }: Props) {
  const parts = (q.payload?.text ?? "").split("___"); const bank = q.payload?.bank ?? []; const v = value as string[]; const key = (result?.key as string[] | undefined) ?? [];
  const order = useOrder(bank.length, q.id);
  const used = (w: number) => v.filter((x) => x === bank[w]).length >= bank.filter((x) => x === bank[w]).length;
  const put = (w: number) => { if (locked || used(w)) return; const i = v.findIndex((x) => !x); if (i >= 0) onChange(v.map((x, j) => (j === i ? bank[w] : x))); };
  return (<div className="space-y-4">
    <p className="text-lg font-bold leading-loose">{parts.map((t, i) => (<span key={i}>{t}{i < parts.length - 1 && (() => { const filled = v[i]; const right = locked && result ? filled === key[i] : null; return (
      <button type="button" disabled={locked || !filled} onClick={() => onChange(v.map((x, j) => (j === i ? "" : x)))} className={`inline-block align-baseline mx-1 min-w-20 px-3 py-1 rounded-xl border-2 border-b-4 font-black ${right === true ? good : right === false ? badc : filled ? sel : "border-dashed border-line text-muted"}`}>{filled || "\u00A0"}</button>); })()}</span>))}</p>
    {locked && result && !result.correct && <p className="text-sm font-black text-ok-dark">Answer: {key.join(", ")}</p>}
    <div className="flex flex-wrap gap-2">{order.map((w) => <button key={w} type="button" disabled={locked || used(w)} onClick={() => put(w)} className={`rounded-xl border-2 border-b-4 px-3 py-2 font-bold ${used(w) ? "border-line text-muted opacity-40" : idle}`}>{bank[w]}</button>)}</div>
  </div>);
}

function Order({ q, value, onChange, locked, result }: Props) {
  const items = q.payload?.items ?? []; const v = value as number[]; const key = (result?.key as number[] | undefined) ?? [];
  return (<div className="space-y-3">
    {items.map((t, i) => { const at = v.indexOf(i); const on = at >= 0; const right = locked && result && on ? key[at] === i : null; return (
      <button key={i} type="button" disabled={locked} aria-pressed={on} onClick={() => onChange(on ? v.filter((x) => x !== i) : [...v, i])} className={`${base} w-full flex items-center gap-3 ${right === true ? good : right === false ? badc : on ? sel : idle}`}>
        <span aria-hidden className={`grid place-items-center size-7 rounded-full border-2 text-sm font-black shrink-0 ${on ? "border-info bg-info text-white" : "border-line text-muted"}`}>{on ? at + 1 : ""}</span><span className="flex-1">{t}</span></button>); })}
    {locked && result && !result.correct && <p className="text-sm font-black text-ok-dark">Order: {key.map((i) => items[i]).join(" > ")}</p>}
    {!locked && v.length > 0 && <button type="button" className="text-sm font-black text-info" onClick={() => onChange([])}>Clear order</button>}
  </div>);
}

function Sort({ q, value, onChange, locked, result }: Props) {
  const items = q.payload?.items ?? []; const buckets = q.payload?.buckets ?? []; const v = value as number[]; const key = (result?.key as number[] | undefined) ?? [];
  return (<div className="space-y-3">{items.map((t, i) => { const right = locked && result ? v[i] === key[i] : null; return (
    <div key={i} className={`rounded-2xl border-2 p-3 space-y-2 ${right === true ? "border-ok" : right === false ? "border-bad" : "border-line"}`}>
      <p className="font-bold leading-snug">{t}</p>
      <div className="grid grid-cols-2 gap-2">{buckets.map((b, bi) => { const on = v[i] === bi; const isKey = locked && result && key[i] === bi; const wrong = locked && result && on && !isKey; return (
        <button key={bi} type="button" disabled={locked} aria-pressed={on} onClick={() => onChange(v.map((x, j) => (j === i ? bi : x)))} className={`rounded-xl border-2 border-b-4 py-2 px-2 font-black text-sm ${isKey ? good : wrong ? badc : on ? sel : idle}`}>{b}</button>); })}</div>
    </div>); })}</div>);
}

/** Answer area for the question styles that are not a plain pick-one. */
export function XAnswer(p: Props) {
  const T = { multi: Multi, tfset: TfSet, match: Match, type: TypeIn, fill: Fill, order: Order, sort: Sort, explain: Explain }[p.q.qtype ?? ""];
  if (!T) return null;
  return (<div className="space-y-3"><p className="text-xs font-black uppercase tracking-widest text-muted">{X_PROMPT[p.q.qtype ?? ""]}</p><T key={p.q.id} {...p} value={xSafe(p.q, p.value)} /></div>);
}

/** Text of a pick-one option; an option written as img:<path> is shown as a picture. */
export function OptText({ t }: { t: string }) {
  if (t.startsWith("img:")) /* eslint-disable-next-line @next/next/no-img-element */ return <img src={`/media/${t.slice(4)}`} alt="Option" className="w-full max-h-40 object-contain rounded-xl bg-white" loading="eager" decoding="async" />;
  return <span className="flex-1">{t}</span>;
}

/** The right answer in words; a picture option is shown as a small picture. */
export function AnsText({ t }: { t?: string }) {
  if (t?.startsWith("img:")) /* eslint-disable-next-line @next/next/no-img-element */ return <img src={`/media/${t.slice(4)}`} alt="Correct diagram" className="mt-1 h-24 w-auto max-w-full object-contain rounded-lg bg-white" />;
  return <>{t}</>;
}

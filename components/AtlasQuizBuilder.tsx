"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export type Topic = { id: string; module_id: string; region: string; name: string; easy: number; medium: number; hard: number; diagrams: number; clinical: number; total: number };
export type Mod = { id: string; code: string; title: string; ready: boolean };

const LEVELS = [["mixed", "Mixed"], ["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]] as const;
const TYPES = [["all", "All questions"], ["diagrams", "Diagram questions"], ["clinical", "Clinical cases"]] as const;
const PRESETS = [10, 20, 30, 50, 100];

export function AtlasQuizBuilder({ modules, topics }: { modules: Mod[]; topics: Topic[] }) {
  const router = useRouter();
  const first = modules.find((m) => m.ready)?.id ?? modules[0]?.id ?? "";
  const [mod, setMod] = useState(first);
  const [region, setRegion] = useState<string | null>(null);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [level, setLevel] = useState<(typeof LEVELS)[number][0]>("mixed");
  const [type, setType] = useState<(typeof TYPES)[number][0]>("all");
  const [n, setN] = useState(20);

  const inMod = useMemo(() => topics.filter((t) => t.module_id === mod), [topics, mod]);
  const regions = useMemo(() => [...new Set(inMod.map((t) => t.region))], [inMod]);
  const reg = region && regions.includes(region) ? region : regions[0] ?? null;
  const list = inMod.filter((t) => t.region === reg);
  const chosen = topics.filter((t) => sel.has(t.id));
  const avail = chosen.reduce((a, t) => a + (type === "diagrams" ? t.diagrams : type === "clinical" ? t.clinical : level === "easy" ? t.easy : level === "medium" ? t.medium : level === "hard" ? t.hard : t.total), 0);
  const max = Math.max(0, Math.min(100, avail));
  const count = Math.min(n, max);
  const toggle = (id: string) => setSel((s) => { const x = new Set(s); if (x.has(id)) x.delete(id); else x.add(id); return x; });
  const allOn = list.length > 0 && list.every((t) => sel.has(t.id));
  const toggleAll = () => setSel((s) => { const x = new Set(s); list.forEach((t) => (allOn ? x.delete(t.id) : x.add(t.id))); return x; });
  const go = () => router.push(`/atlas/quiz?t=${[...sel].join(",")}&lv=${level}&ty=${type}&n=${count}`);

  return (<div className="qb">
    <div className="qb-step"><span className="qb-no" style={{ background: "#1CB0F6" }}>1</span><b>Course</b></div>
    <div className="qb-chips">{modules.map((m) => <button key={m.id} type="button" disabled={!m.ready} className={`qb-chip ${mod === m.id ? "on" : ""}`} onClick={() => { setMod(m.id); setRegion(null); setSel(new Set()); }}>{m.code.toUpperCase()}{!m.ready && <small> soon</small>}</button>)}</div>
    {reg && <>
      <div className="qb-step"><span className="qb-no" style={{ background: "#CE82FF" }}>2</span><b>Region</b></div>
      <div className="qb-chips">{regions.map((r) => <button key={r} type="button" className={`qb-chip ${reg === r ? "on" : ""}`} onClick={() => setRegion(r)}>{r}</button>)}</div>
      <div className="qb-step"><span className="qb-no" style={{ background: "#FF9600" }}>3</span><b>Parts to be quizzed on</b>
        <button type="button" className="qb-link" onClick={toggleAll}>{allOn ? "Clear" : "Select all"}</button></div>
      <div className="qb-parts">{list.map((t) => <button key={t.id} type="button" aria-pressed={sel.has(t.id)} className={`qb-part ${sel.has(t.id) ? "on" : ""}`} onClick={() => toggle(t.id)}>
        <span className="qb-tick">{sel.has(t.id) ? "✓" : ""}</span><span className="flex-1 text-left">{t.name}</span><span className="qb-n">{t.total}</span></button>)}</div>
      <div className="qb-step"><span className="qb-no" style={{ background: "#FF4B4B" }}>4</span><b>Level</b></div>
      <div className="qb-seg">{LEVELS.map(([k, l]) => <button key={k} type="button" className={level === k ? "on" : ""} onClick={() => setLevel(k)}>{l}</button>)}</div>
      <div className="qb-step"><span className="qb-no" style={{ background: "#00B894" }}>5</span><b>Question type</b></div>
      <div className="qb-seg">{TYPES.map(([k, l]) => <button key={k} type="button" className={type === k ? "on" : ""} onClick={() => setType(k)}>{l}</button>)}</div>
      <div className="qb-step"><span className="qb-no" style={{ background: "#4C6EF5" }}>6</span><b>How many questions</b></div>
      <div className="qb-count">
        <div className="qb-presets">{PRESETS.map((p) => <button key={p} type="button" className={n === p ? "on" : ""} onClick={() => setN(p)}>{p}</button>)}</div>
        <label className="qb-num">Or type a number (1 to 100)
          <input type="number" inputMode="numeric" min={1} max={100} value={n} onChange={(e) => setN(Math.max(1, Math.min(100, Number(e.target.value) || 1)))} /></label>
      </div>
      <div className="qb-go">
        <div className="text-sm font-bold text-muted">{sel.size === 0 ? "Pick at least one part." : max === 0 ? "No questions match these choices yet." : count < n ? `Only ${max} questions match, so the quiz will have ${count}.` : `${count} questions from ${sel.size} part${sel.size > 1 ? "s" : ""}.`}</div>
        <button type="button" className="btn btn-theme w-full" disabled={sel.size === 0 || max === 0} onClick={go}>Start quiz</button>
        <p className="text-xs font-semibold text-muted">Practice only: no hearts lost and no XP.</p>
      </div>
    </>}
  </div>);
}

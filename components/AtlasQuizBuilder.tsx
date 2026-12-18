"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icons";

export type Topic = { id: string; module_id: string; region: string; name: string; easy: number; medium: number; hard: number; diagrams: number; clinical: number; total: number };
export type Mod = { id: string; code: string; title: string; ready: boolean };

const LEVELS = [["mixed", "Mixed"], ["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]] as const;
const TYPES = [["all", "All questions"], ["diagrams", "Diagram questions"], ["clinical", "Clinical cases"]] as const;

export function AtlasQuizBuilder({ modules, topics }: { modules: Mod[]; topics: Topic[] }) {
  const router = useRouter();
  const first = modules.find((m) => m.ready)?.id ?? modules[0]?.id ?? "";
  const [mod, setMod] = useState(first);
  const [region, setRegion] = useState<string | null>(null);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [level, setLevel] = useState<(typeof LEVELS)[number][0]>("mixed");
  const [type, setType] = useState<(typeof TYPES)[number][0]>("all");
  const [n, setN] = useState(20);
  const [timed, setTimed] = useState(false);
  const [secs, setSecs] = useState(30);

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
  const go = () => router.push(`/atlas/quiz?t=${[...sel].join(",")}&lv=${level}&ty=${type}&n=${count}&s=${timed ? secs : 0}`);

  const step = (d: number) => setN((v) => Math.max(5, Math.min(100, v + d)));
  return (<div className="qb2">
    <div className="qb2-tabs" role="tablist" aria-label="Course">{modules.map((m) => <button key={m.id} type="button" role="tab" aria-selected={mod === m.id} disabled={!m.ready} className={mod === m.id ? "on" : ""} onClick={() => { setMod(m.id); setRegion(null); setSel(new Set()); }}>{m.code.toUpperCase()}</button>)}</div>
    {reg && <>
      <div className="qb2-tabs sm" role="tablist" aria-label="Region">{regions.map((r) => <button key={r} type="button" role="tab" aria-selected={reg === r} className={reg === r ? "on" : ""} onClick={() => setRegion(r)}>{r}</button>)}</div>
      <div className="qb2-list">
        <div className="qb2-head"><span>Topics</span><button type="button" onClick={toggleAll}>{allOn ? "Clear" : "Select all"}</button></div>
        {list.map((t) => <button key={t.id} type="button" aria-pressed={sel.has(t.id)} className={`qb2-row ${sel.has(t.id) ? "on" : ""}`} onClick={() => toggle(t.id)}>
          <span className="qb2-tick" aria-hidden>{sel.has(t.id) ? "✓" : ""}</span><span className="flex-1 text-left">{t.name}</span><span className="qb2-n">{t.total}</span></button>)}
      </div>
      <div className="qb2-set">
        <label>Level<select value={level} onChange={(e) => setLevel(e.target.value as typeof level)}>{LEVELS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label>Type<select value={type} onChange={(e) => setType(e.target.value as typeof type)}>{TYPES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <div className="qb2-step" role="group" aria-label="Number of questions"><span>Questions</span>
          <div><button type="button" aria-label="Fewer questions" onClick={() => step(-5)}>−</button><b>{count || n}</b><button type="button" aria-label="More questions" onClick={() => step(5)}>+</button></div></div>
      </div>
      <div className="bz-card" style={{ margin: "12px 0" }}>
        <div className="bz-title"><span className="bz-num">T</span><h2>Timer</h2></div>
        <div className="bz-seg" role="radiogroup" aria-label="Timer">{([["off", "Not timed"], ["on", "Timed"]] as const).map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={(k === "on") === timed} className={(k === "on") === timed ? "on" : ""} onClick={() => setTimed(k === "on")}>{l}</button>)}</div>
        {timed && <div className="bz-chips" role="group" aria-label="Seconds per question">{[15, 20, 30, 45, 60].map((v) => <button key={v} type="button" className={secs === v ? "on" : ""} onClick={() => setSecs(v)}>{v}s</button>)}<span className="bz-hint">per question, longer for longer styles</span></div>}
      </div>
      <div className="qb2-go">
        <p>{sel.size === 0 ? "Pick at least one topic." : max === 0 ? "No questions match these choices yet." : count < n ? `Only ${max} questions match.` : `${count} questions from ${sel.size} topic${sel.size > 1 ? "s" : ""}${timed ? `, ${secs}s each` : ", not timed"}. Practice only.`}</p>
        <button type="button" className="btn btn-theme !min-h-12" disabled={sel.size === 0 || max === 0} onClick={go} aria-label="Start quiz"><Icon name="target" size={22} />Start</button>
      </div>
    </>}
  </div>);
}

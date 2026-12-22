"use client";
import { ShareLink } from "@/components/ShareLink";
import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icons";
import { supabaseBrowser } from "@/lib/supabase/client";
import { themeFor } from "@/lib/theme";
import { TypePicker, ALL_TYPES } from "@/components/TypePicker";

export type BlitzLesson = { id: string; title: string; position: number; kind: "lesson" | "clinical" | "boss"; group?: string; groupTitle?: string; slug?: string; easy: number; medium: number; hard: number; diagrams: number; clinical: number; total: number; qt?: Record<string, number> };

const LEVELS = [["mixed", "Mixed"], ["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]] as const;
const TYPES = [["all", "All"], ["diagrams", "Diagrams"], ["clinical", "Clinical"]] as const;
const ORDER = [["random", "Random"], ["map", "Map order"]] as const;
const SECS = [15, 20, 30, 45, 60];
const COUNTS = [10, 20, 30, 50, 100];

function Seg<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void }) {
  return (<div className="bz-seg" role="radiogroup" aria-label={label}>{options.map(([k, l]) => <button key={String(k)} type="button" role="radio" aria-checked={value === k} className={value === k ? "on" : ""} onClick={() => onChange(k)}>{l}</button>)}</div>);
}

/** Blitz: choose parts of a module's map, how many questions, timer, difficulty, type and order. Practice only. */
export function BlitzBuilder({ code, title, lessons, exam = false }: { code: string; title: string; lessons: BlitzLesson[]; exam?: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [level, setLevel] = useState<(typeof LEVELS)[number][0]>("mixed");
  const [type, setType] = useState<(typeof TYPES)[number][0]>("all");
  const [styles, setStyles] = useState<Set<string>>(new Set(ALL_TYPES));
  const [order, setOrder] = useState<(typeof ORDER)[number][0]>("random");
  const [timedState, setTimed] = useState(false); const timed = exam || timedState;
  const [secs, setSecs] = useState(30);
  const [n, setN] = useState(20);

  const [saved, setSaved] = useState<{ i: number; n: number } | null>(null);
  useEffect(() => { try { const r = JSON.parse(localStorage.getItem(`xs-pq:blitz:${code}`) ?? "null"); if (r && Array.isArray(r.set) && r.i < r.set.length) setSaved({ i: r.i, n: r.set.length }); } catch { /* none */ } }, [code]);
  const chosen = useMemo(() => lessons.filter((l) => sel.has(l.id)), [lessons, sel]);
  const sc = (l: BlitzLesson) => (styles.size === ALL_TYPES.length || !l.qt ? l.total : [...styles].reduce((a, k) => a + (l.qt![k] ?? 0), 0));
  const pick = (l: BlitzLesson) => (styles.size !== ALL_TYPES.length ? Math.min(sc(l), levelN(l)) : levelN(l));
  const levelN = (l: BlitzLesson) => (type === "diagrams" ? l.diagrams : type === "clinical" ? l.clinical : level === "easy" ? l.easy : level === "medium" ? l.medium : level === "hard" ? l.hard : l.total);
  const typeCounts = useMemo(() => { const c: Record<string, number> = {}; for (const l of chosen) for (const [k, v] of Object.entries(l.qt ?? {})) c[k] = (c[k] ?? 0) + v; return chosen.length && chosen.some((l) => l.qt) ? c : undefined; }, [chosen]);
  const avail = chosen.reduce((a, l) => a + pick(l), 0);
  const max = styles.size === 0 ? 0 : Math.min(100, avail);
  const count = Math.min(n, max);
  const toggle = (id: string) => setSel((s) => { const x = new Set(s); if (x.has(id)) x.delete(id); else x.add(id); return x; });
  const set = (f: (l: BlitzLesson) => boolean) => setSel(new Set(lessons.filter(f).map((l) => l.id)));
  const allOn = lessons.length > 0 && sel.size === lessons.length;
  const step = (d: number) => setN((v) => Math.max(5, Math.min(100, v + d)));
  const groups = useMemo(() => { const m = new Map<string, { code: string; title: string; slug?: string; items: BlitzLesson[] }>(); for (const l of lessons) { const g = l.group ?? ""; if (!m.has(g)) m.set(g, { code: g, title: l.groupTitle ?? "", slug: l.slug, items: [] }); m.get(g)!.items.push(l); } return [...m.values()]; }, [lessons]);
  const grouped = true;
  const toggleGroup = (items: BlitzLesson[]) => setSel((s) => { const x = new Set(s); const all = items.every((l) => x.has(l.id)); for (const l of items) { if (all) x.delete(l.id); else x.add(l.id); } return x; });
  const [open, setOpen] = useState<Set<string>>(new Set()); const [topicsOpen, setTopicsOpen] = useState(false);
  const flip = (c: string) => setOpen((o) => { const x = new Set(o); if (x.has(c)) x.delete(c); else x.add(c); return x; });
  const playUrl = `/blitz/${encodeURIComponent(code)}/play?l=${chosen.map((l) => l.id).join(",")}&lv=${level}&ty=${type}&n=${count}&o=${order}&st=${styles.size === ALL_TYPES.length ? "all" : [...styles].join(",")}&s=${timed ? secs : 0}${exam ? "&x=1" : ""}`;
  const go = () => start(() => router.push(playUrl));
  // A live room made from this exact Blitz: same topics, level and number of questions, answered together (multiple-choice questions).
  const [liveBusy, setLiveBusy] = useState(false); const [liveMsg, setLiveMsg] = useState("");
  const liveRoom = async () => {
    setLiveBusy(true); setLiveMsg("");
    const { data } = await supabaseBrowser().rpc("lobby_create_blitz", { p_lessons: chosen.map((l) => l.id), p_level: level, p_n: Math.max(5, Math.min(50, count)), p_max: 40 });
    const d = data as { ok: boolean; code?: string; why?: string } | null; setLiveBusy(false);
    if (d?.ok && d.code) router.push(`/lobby/${d.code}`); else setLiveMsg(d?.why === "slow" ? "You have made a lot of rooms. Try again later." : "Could not make the room.");
  };
  const kindLabel = (l: BlitzLesson) => (l.kind === "clinical" ? "Clinical level" : l.kind === "boss" ? "Final boss" : "");

  return (<div className="bz">
    {saved && <section className="bz-card" aria-label="Unfinished Blitz">
      <div className="bz-title"><h2>Continue your Blitz</h2></div>
      <div className="h-3 rounded-full bg-line overflow-hidden"><div className="h-full rounded-full bar-theme" style={{ width: `${Math.round((saved.i / saved.n) * 100)}%` }} /></div>
      <p className="bz-hint">{saved.i} of {saved.n} answered ({Math.round((saved.i / saved.n) * 100)}%). Your place is saved.</p>
      <div className="flex gap-2"><Link href={`/blitz/${encodeURIComponent(code)}/play?resume=1`} className="btn btn-theme flex-1 !min-h-12">Continue Blitz</Link>
        <button type="button" className="btn !min-h-12" onClick={() => { try { localStorage.removeItem(`xs-pq:blitz:${code}`); } catch { /* ignore */ } setSaved(null); }}>Discard</button></div>
    </section>}
    <section className="bz-group" aria-labelledby="bz-parts">
      <button type="button" className="bz-set !gap-0 w-full text-left" aria-expanded={topicsOpen} onClick={() => setTopicsOpen((o) => !o)}>
        <span className="bz-sh"><span className="bz-ico" style={{ ["--ic" as string]: "var(--color-info)" }}><Icon name="book" size={22} /></span><b id="bz-parts">Topics</b>
          <span className="bz-val !text-sm">{sel.size ? `${sel.size} selected` : "Pick topics"}</span><span className={`bz-chev ${topicsOpen ? "up" : ""}`} aria-hidden><Icon name="back" size={16} /></span></span></button>
      {topicsOpen && <div className="bz-set">
        <select aria-label="Quick select" value="" onChange={(e) => { const v = e.target.value; if (v === "all") set(() => true); else if (v === "lessons") set((l) => l.kind === "lesson"); else if (v === "extra") set((l) => l.kind !== "lesson"); else if (v === "none") setSel(new Set()); }} className="input w-full">
          <option value="">Quick select</option><option value="all">Everything</option><option value="lessons">Lessons only</option><option value="extra">Clinical levels and bosses</option><option value="none">Clear</option></select>
      <div className="bz-mods">
      {groups.map((g) => { const isOpen = !grouped || open.has(g.code); const n = g.items.filter((l) => sel.has(l.id)).length; const all = n === g.items.length;
        return (<div key={g.code} className={`bz-mod ${n ? "has" : ""}`} style={g.slug ? themeFor(g.slug) : undefined}>
          {grouped && <div className="bz-mh">
            <button type="button" className={`bz-tick ${all ? "on" : n ? "part" : ""}`} aria-label={`Select all of ${g.code}`} aria-pressed={all} onClick={() => toggleGroup(g.items)}>{all ? "✓" : n ? "–" : ""}</button>
            <button type="button" className="bz-mt" aria-expanded={isOpen} onClick={() => flip(g.code)}>
              <span className="bz-name"><b>{g.code || "All topics"}</b><em>{g.title}</em></span>
              <span className="bz-n">{n ? `${n} of ${g.items.length}` : `${g.items.length} topics`}</span>
              <span className={`bz-chev ${isOpen ? "up" : ""}`} aria-hidden><Icon name="back" size={16} /></span>
            </button></div>}
          {isOpen && <div className="bz-list" style={{ maxHeight: "18rem", overflowY: "auto" }}>{g.items.map((l, i) => (<button key={l.id} type="button" aria-pressed={sel.has(l.id)} className={`bz-row ${sel.has(l.id) ? "on" : ""}`} onClick={() => toggle(l.id)}>
            <span className={`bz-tick ${sel.has(l.id) ? "on" : ""}`} aria-hidden>{sel.has(l.id) ? "✓" : ""}</span>
            <span className="bz-name">{l.title.replace(/^(Clinical Level|Final Boss):\s*/, "")}{kindLabel(l) && <em>{kindLabel(l)}</em>}</span>
            <span className="bz-n">{pick(l)}</span></button>))}</div>}
        </div>); })}
      </div>
      </div>}
    </section>

    <section className="bz-group" aria-label="Quiz settings">
      <div className="bz-set"><div className="bz-sh"><span className="bz-ico" style={{ ["--ic" as string]: "var(--color-info)" }}><Icon name="target" size={22} /></span><b>Questions</b><span className="bz-val">{count || n}</span></div>
        <div className="bz-chips" role="group" aria-label="Number of questions">{COUNTS.map((c) => <button key={c} type="button" className={n === c ? "on" : ""} onClick={() => setN(c)}>{c}</button>)}</div></div>
      <div className="bz-set"><div className="bz-sh"><span className="bz-ico" style={{ ["--ic" as string]: "var(--color-gold)" }}><Icon name="bolt" size={22} /></span><b>Timer</b>
        <button type="button" role="switch" aria-checked={timed} aria-label="Timed" onClick={() => { if (!exam) setTimed(!timed); }} className={`tgl ml-auto ${timed ? "is-on" : ""}`}><i /></button></div>
        {timed && <div className="bz-chips" role="group" aria-label="Seconds per question">{SECS.map((x) => <button key={x} type="button" className={secs === x ? "on" : ""} onClick={() => setSecs(x)}>{x}s</button>)}<span className="bz-hint">per question</span></div>}</div>
      <div className="bz-set"><div className="bz-sh"><span className="bz-ico" style={{ ["--ic" as string]: "var(--color-bad)" }}><Icon name="fire" size={22} /></span><b>Difficulty</b></div>
        <Seg label="Difficulty" value={level} options={LEVELS} onChange={setLevel} /></div>
      <div className="bz-set"><div className="bz-sh"><span className="bz-ico" style={{ ["--ic" as string]: "var(--color-ok)" }}><Icon name="bulb" size={22} /></span><b>Focus</b></div>
        <Seg label="Question focus" value={type} options={TYPES} onChange={setType} /></div>
      <div className="bz-set"><div className="bz-sh"><span className="bz-ico" style={{ ["--ic" as string]: "#8B5CF6" }}><Icon name="cards" size={22} /></span><b>Question styles</b></div>
        <TypePicker value={styles} onChange={setStyles} counts={typeCounts} /></div>
      <div className="bz-set"><div className="bz-sh"><span className="bz-ico" style={{ ["--ic" as string]: "var(--color-info)" }}><Icon name="flag" size={22} /></span><b>Order</b></div>
        <Seg label="Order" value={order} options={ORDER} onChange={setOrder} /></div>
    </section>

    <div className="bz-go">
      <p>{liveMsg ? liveMsg : sel.size === 0 ? "Pick at least one topic from the map to start." : max === 0 ? "No questions match these choices yet." : count < n ? `Only ${max} questions match.` : `${count} questions from ${sel.size} part${sel.size > 1 ? "s" : ""}${timed ? `, ${secs}s each` : ", not timed"}. Practice only.`}</p>
      <ShareLink compact className="btn !min-h-12 !px-4" path={playUrl} label={`${title} Blitz`} disabled={sel.size === 0 || max === 0} />
      <button type="button" className="btn !min-h-12 !px-4" aria-label="Play this Blitz live with friends" title="Play live with friends" disabled={sel.size === 0 || max === 0 || liveBusy} onClick={liveRoom}><Icon name="target" size={22} /></button>
      <button type="button" className="btn btn-theme !min-h-12" disabled={sel.size === 0 || max === 0 || pending} onClick={go} aria-label={`Start Blitz for ${title}`}><Icon name="bolt" size={22} />{pending ? "Starting" : "Start"}</button>
    </div>
  </div>);
}

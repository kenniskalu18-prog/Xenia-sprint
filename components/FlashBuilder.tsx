"use client";
import { ShareLink } from "@/components/ShareLink";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icons";

export type FlashMod = { code: string; title: string };
export type FlashLesson = { module: string; id: string; title: string; position: number; total: number; img: number; text: number };

const TYPES = [["mixed", "Mixed"], ["images", "With images"], ["text", "Without images"]] as const;
const ORDER = [["random", "Random"], ["map", "Map order"]] as const;
const COUNTS = [10, 20, 30, 50, 100];

function Seg<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void }) {
  return (<div className="bz-seg" role="radiogroup" aria-label={label}>{options.map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={value === k} className={value === k ? "on" : ""} onClick={() => onChange(k)}>{l}</button>)}</div>);
}

/** Flashcard practice: pick modules and parts, card type, how many and the order. */
export function FlashBuilder({ mods, lessons, first }: { mods: FlashMod[]; lessons: FlashLesson[]; first: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msel, setMsel] = useState<Set<string>>(new Set(first ? [first] : []));
  const locked = !!first;
  const [sel, setSel] = useState<Set<string>>(() => new Set(first ? lessons.filter((l) => l.module === first).map((l) => l.id) : []));
  const [type, setType] = useState<(typeof TYPES)[number][0]>("mixed");
  const [order, setOrder] = useState<(typeof ORDER)[number][0]>("random");
  const [n, setN] = useState(30);

  const shown = useMemo(() => lessons.filter((l) => msel.has(l.module)), [lessons, msel]);
  const pick = (l: FlashLesson) => (type === "images" ? l.img : type === "text" ? l.text : l.total);
  const chosen = shown.filter((l) => sel.has(l.id));
  const avail = chosen.reduce((a, l) => a + pick(l), 0);
  const count = Math.min(n, avail, 200);
  const toggleMod = (c: string) => setMsel((s) => { const x = new Set(s); if (x.has(c)) x.delete(c); else x.add(c); return x; });
  const toggle = (id: string) => setSel((s) => { const x = new Set(s); if (x.has(id)) x.delete(id); else x.add(id); return x; });
  const all = shown.length > 0 && shown.every((l) => sel.has(l.id));
  const playUrl = `/flashcards/play?l=${chosen.map((l) => l.id).join(",")}&ty=${type}&n=${count}&o=${order}&m=${[...msel].join(",")}`;
  const go = () => start(() => router.push(playUrl));
  const clean = (t: string) => t.replace(/^(Clinical Level|Final Boss):\s*/, "");

  return (<div className="bz">
    {!locked && <section className="bz-card" aria-labelledby="fb-m">
      <div className="bz-title"><span className="bz-num">1</span><h2 id="fb-m">Modules</h2></div>
      <div className="bz-chips" role="group" aria-label="Modules">{mods.map((m) => <button key={m.code} type="button" className={msel.has(m.code) ? "on" : ""} aria-pressed={msel.has(m.code)} onClick={() => toggleMod(m.code)}>{m.code}</button>)}</div>
      <p className="bz-hint">Pick one module, or several to mix them.</p>
    </section>}

    <section className="bz-card" aria-labelledby="fb-p">
      <div className="bz-title"><span className="bz-num">{locked ? 1 : 2}</span><h2 id="fb-p">Parts</h2></div>
      <div className="bz-chips" role="group" aria-label="Quick picks">
        <button type="button" className={all ? "on" : ""} onClick={() => setSel(all ? new Set() : new Set(shown.map((l) => l.id)))}>Everything</button>
        <button type="button" onClick={() => setSel(new Set())}>Clear</button>
      </div>
      {shown.length === 0 ? <p className="bz-hint">Pick a module first.</p> : <div className="bz-list">
        {shown.map((l, i) => (<button key={l.id} type="button" aria-pressed={sel.has(l.id)} className={`bz-row ${sel.has(l.id) ? "on" : ""}`} onClick={() => toggle(l.id)}>
          <span className="bz-tick" aria-hidden>{sel.has(l.id) ? "✓" : ""}</span>
          <span className="bz-idx" aria-hidden>{i + 1}</span>
          <span className="bz-name">{clean(l.title)}{msel.size > 1 && <em>{l.module}</em>}</span>
          <span className="bz-n">{pick(l)}</span></button>))}
      </div>}
    </section>

    <section className="bz-card" aria-labelledby="fb-t">
      <div className="bz-title"><span className="bz-num">{locked ? 2 : 3}</span><h2 id="fb-t">Card type</h2></div>
      <Seg label="Card type" value={type} options={TYPES} onChange={setType} />
      <p className="bz-hint">{type === "images" ? "Only cards that carry a picture." : type === "text" ? "Only cards with words, no pictures." : "Cards with and without pictures together."}</p>
    </section>

    <section className="bz-card" aria-labelledby="fb-n">
      <div className="bz-title"><span className="bz-num">{locked ? 3 : 4}</span><h2 id="fb-n">How many cards</h2></div>
      <div className="bz-chips" role="group" aria-label="Number of cards">{COUNTS.map((c) => <button key={c} type="button" className={n === c ? "on" : ""} onClick={() => setN(c)}>{c}</button>)}</div>
    </section>

    <section className="bz-card" aria-labelledby="fb-o">
      <div className="bz-title"><span className="bz-num">{locked ? 4 : 5}</span><h2 id="fb-o">Order</h2></div>
      <Seg label="Order" value={order} options={ORDER} onChange={setOrder} />
      <p className="bz-hint">{order === "map" ? "Cards follow the order of the map, spread evenly over the parts you picked." : "Cards from the parts you picked, shuffled."}</p>
    </section>

    <div className="bz-go">
      <p>{chosen.length === 0 ? "Pick at least one topic to start." : avail === 0 ? "No cards match these choices." : count < n ? `Only ${avail} cards match.` : `${count} cards from ${chosen.length} part${chosen.length > 1 ? "s" : ""}.`}</p>
      <ShareLink compact className="btn !min-h-12 !px-4" path={playUrl} label="Flashcards" disabled={chosen.length === 0 || avail === 0} />
      <button type="button" className="btn btn-theme !min-h-12" disabled={chosen.length === 0 || avail === 0 || pending} onClick={go}><Icon name="cards" size={22} />{pending ? "Starting" : "Start"}</button>
    </div>
  </div>);
}

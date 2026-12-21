"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

export type Tile = { code: string; title: string; cover: string; pct: number };
export type Group = { id: string; title: string; tiles: Tile[] };

const href = (code: string) => `/library/${encodeURIComponent(code)}`;

function Ring({ pct }: { pct: number }) {
  return <span className="lib-ring" style={{ ["--p" as string]: pct }} role="img" aria-label={`${pct} percent done`}><span>{pct}%</span></span>;
}

/** Module picker for the Library: a Continue strip, filter chips and a two-column grid of cover tiles. Scales to many courses. */
export function LibraryModules({ groups, recent }: { groups: Group[]; recent: string[] }) {
  const [f, setF] = useState<string>("all");
  /* Coming back from a module must land on the tab you were on, so the choice is remembered. */
  useEffect(() => { try { const v = sessionStorage.getItem("xs-lib-tab"); if (v && (v === "all" || v === "progress" || groups.some((g) => g.id === v))) setF(v); } catch { /* ignore */ } }, [groups]);
  const pick = (v: string) => { setF(v); try { sessionStorage.setItem("xs-lib-tab", v); } catch { /* ignore */ } };
  const all = useMemo(() => groups.flatMap((g) => g.tiles), [groups]);
  const byCode = useMemo(() => new Map(all.map((t) => [t.code, t])), [all]);
  const cont = recent.map((c) => byCode.get(c)).filter((t): t is Tile => !!t).slice(0, 4);
  const showChips = all.length > 6 || groups.length > 1;
  const shown = groups
    .filter((g) => f === "all" || f === "progress" || g.id === f)
    .map((g) => ({ ...g, tiles: f === "progress" ? g.tiles.filter((t) => t.pct > 0 && t.pct < 100) : g.tiles }))
    .filter((g) => g.tiles.length > 0);
  return (
    <>
      {cont.length > 0 && (
        <section className="space-y-2" aria-label="Continue where you left off">
          <h2 className="text-base font-black">Continue</h2>
          <div className="lib-cont">
            {cont.map((t) => (
              <Link key={t.code} href={href(t.code)} className="lib-card items-center lib-cont-item">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={t.cover} alt="" className="lib-modimg" />
                <span className="min-w-0 flex-1">
                  <span className="block font-black">{t.code}</span>
                  <span className="block text-xs font-semibold text-muted truncate">{t.title}</span>
                  <span className="mt-1.5 flex items-center gap-2"><span className="flex-1 h-2 rounded-full bg-line overflow-hidden"><span className="block h-full rounded-full" style={{ width: `${t.pct}%`, background: "var(--color-ok)" }} /></span><span className="text-xs font-black tabular-nums text-muted">{t.pct}%</span></span>
                </span>
              </Link>))}
          </div>
        </section>)}
      {showChips && (
        <div className="lib-chips" role="group" aria-label="Filter modules">
          {[{ id: "all", title: "All" }, ...groups.map((g) => ({ id: g.id, title: g.title })), { id: "progress", title: "In progress" }].map((c) => (
            <button key={c.id} type="button" className="lib-chip" aria-pressed={f === c.id} onClick={() => pick(c.id)}>{c.title}</button>))}
        </div>)}
      {shown.length === 0 && <p className="card text-center font-bold text-muted">Nothing in progress yet. Open a module to get started.</p>}
      {shown.map((g) => (
        <section key={g.id} className="space-y-2">
          {(f === "all" || f === "progress") && groups.length > 1 && <h2 className="text-lg font-black">{g.title}</h2>}
          <ul className="lib-grid">
            {g.tiles.map((t) => (
              <li key={t.code}>
                <Link href={href(t.code)} className="lib-tile">
                  <span className="lib-tile-cov">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={t.cover} alt="" />
                    <Ring pct={t.pct} />
                  </span>
                  <span className="lib-tile-tx"><span className="block font-black">{t.code}</span><span className="block text-xs font-semibold text-muted lib-tile-title">{t.title}</span></span>
                </Link>
              </li>))}
          </ul>
        </section>))}
    </>);
}

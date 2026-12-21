"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MODELS3D } from "@/lib/models3d";

/* eslint-disable @typescript-eslint/no-explicit-any */
const API_SRC = "https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js";
let apiPromise: Promise<void> | null = null;
const loadApi = () => (apiPromise ??= new Promise<void>((res, rej) => {
  if ((window as any).Sketchfab) return res();
  const s = document.createElement("script"); s.src = API_SRC; s.onload = () => res(); s.onerror = () => { apiPromise = null; rej(new Error("api")); }; document.head.appendChild(s);
}));

type Struct = { id: number; name: string; key: string };
/** One live 3D viewer per body system. They are kept for the whole visit, so leaving the Atlas and coming back shows the model at once. */
type Entry = { uid: string; iframe: HTMLIFrameElement; api: any; nodes: Record<string, any>; structs: Struct[]; state: "loading" | "ready" | "noapi"; hidden: number[]; sub: (() => void) | null; onClick: ((info: any) => void) | null };
const store = new Map<string, Entry>();
let host: HTMLDivElement | null = null;
const getHost = () => { if (!host || !host.isConnected) { host = document.createElement("div"); host.setAttribute("aria-hidden", "true"); host.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;z-index:20"; document.body.appendChild(host); } return host; };
const park = (f: HTMLIFrameElement) => { f.style.cssText = "position:fixed;left:-9999px;top:0;width:320px;height:240px;border:0;visibility:hidden;pointer-events:none"; };
function makeEntry(layer: string, uid: string, partKeyFn: (n: string) => string): Entry {
  const iframe = document.createElement("iframe"); iframe.title = `3D atlas: ${layer}`; iframe.allow = "autoplay; fullscreen; xr-spatial-tracking"; iframe.setAttribute("allowfullscreen", ""); park(iframe); getHost().appendChild(iframe);
  const e: Entry = { uid, iframe, api: null, nodes: {}, structs: [], state: "loading", hidden: [], sub: null, onClick: null };
  const ping = () => e.sub?.();
  loadApi().then(() => {
    const client = new (window as any).Sketchfab(iframe);
    client.init(uid, {
      success(a: any) {
        e.api = a; a.start();
        a.addEventListener("viewerready", () => {
          e.state = "ready"; ping();
          const th = document.documentElement.getAttribute("data-theme");
          // A solid backdrop (never a transparent canvas, which draws the bones as a black silhouette on iPhone).
          const col = th === "black" ? [0.04, 0.04, 0.05, 1] : th === "dark" ? [0.1, 0.12, 0.24, 1] : [0.88, 0.92, 1, 1];
          try { a.setBackground({ color: col }, () => {}); } catch { /* keep the default backdrop */ }
          a.getNodeMap((err: unknown, map: Record<string, any>) => {
            if (err || !map) return; e.nodes = map;
            const seen = new Set<string>(); const out: Struct[] = [];
            for (const n of Object.values(map) as any[]) {
              const nm = n?.name ? String(n.name).trim() : ""; if (!nm || nm.length < 3 || /^(geometry|group|root|object|mesh|node|matrixtransform|scene|cube|plane|sphere)\b/i.test(nm) || /^[a-z]*\d+$/i.test(nm)) continue;
              const k = partKeyFn(nm); if (!k || seen.has(k)) continue; seen.add(k); out.push({ id: n.instanceID, name: nm.replace(/\.(l|r)$/i, ""), key: k });
            }
            out.sort((x, y) => x.name.localeCompare(y.name)); e.structs = out.slice(0, 700); ping();
          });
          a.addEventListener("click", (info: any) => e.onClick?.(info), { pick: "slow" });
        });
      },
      error() { e.state = "noapi"; ping(); },
      dnt: 1, ui_hint: 0, autostart: 1, transparent: 0, ui_infos: 0, ui_watermark: 0, ui_stop: 0, ui_ar: 0,
    });
  }).catch(() => { e.state = "noapi"; ping(); });
  return e;
}

const LAYERS: { key: string; label: string; hint: string }[] = [
  { key: "skeleton", label: "Skeleton", hint: "Bones with muscle attachments" },
  { key: "joints", label: "Joints", hint: "Joints and ligaments" },
  { key: "muscles", label: "Muscles", hint: "Muscles and tendons" },
  { key: "nerves", label: "Nerves", hint: "Brain and nerves" },
  { key: "vessels", label: "Vessels", hint: "Heart, arteries and veins" },
  { key: "organs", label: "Organs", hint: "Organ systems" },
];
export const partKey = (name: string) => name.toLowerCase().replace(/\.(l|r)$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export type PartInfo = { key: string; n: number };

/** The full 3D atlas: orbit, zoom, pan, tap a structure to name it, hide it to peel back layers, and quiz that part. */
export function AtlasViewer({ parts }: { parts: PartInfo[] }) {
  const [layer, setLayer] = useState("skeleton");
  const [on, setOn] = useState(true);
  const [structs, setStructs] = useState<{ id: number; name: string; key: string }[]>([]);
  const [q, setQ] = useState("");
  const [openList, setOpenList] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "ready" | "noapi">("idle");
  const [hint, setHint] = useState(true);
  useEffect(() => { if (state !== "ready") return; setHint(true); const t = setTimeout(() => setHint(false), 4500); return () => clearTimeout(t); }, [state, layer]);
  const [sel, setSel] = useState<{ id: number; name: string } | null>(null);
  const [hiddenN, setHiddenN] = useState(0);
    const api = useRef<any>(null);
  const nodes = useRef<Record<string, any>>({});
  const hidden = useRef<number[]>([]);
  const m = MODELS3D[layer];

  const slot = useRef<HTMLDivElement>(null); const ovr = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!on) return;
    const e = store.get(layer) ?? (() => { const n = makeEntry(layer, m.uid, partKey); store.set(layer, n); return n; })();
    api.current = e.api; nodes.current = e.nodes; hidden.current = e.hidden;
    const sync = () => { api.current = e.api; nodes.current = e.nodes; hidden.current = e.hidden; setState(e.state); setStructs(e.structs); setHiddenN(e.hidden.length); };
    e.sub = sync; sync(); setSel(null);
    e.onClick = (info: any) => {
      if (!info || info.instanceID == null) { setSel(null); return; }
      let id = info.instanceID; let n = e.nodes[id];
      const parentOf = (x: any) => x?.parentInstanceID ?? x?.parent?.instanceID;
      let guard = 0; while ((!n || !n.name) && guard++ < 6) { id = parentOf(n); n = id != null ? e.nodes[id] : null; if (id == null) break; }
      setSel(n?.name ? { id, name: String(n.name) } : null);
    };
    // The live viewer sits in a page-level layer and is laid exactly over the empty box here, so it is never rebuilt when the page is left.
    let raf = 0;
    const place = () => {
      const r = slot.current?.getBoundingClientRect(); const f = e.iframe; const o = ovr.current;
      if (r && r.width > 0) {
        const top = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
        const navs = Array.from(document.querySelectorAll("nav")).map((x) => x.getBoundingClientRect()).filter((x) => x.top > window.innerHeight * 0.5 && x.height > 0);
        const bot = navs.length ? Math.min(...navs.map((x) => x.top)) : window.innerHeight;
        const cutT = Math.max(0, top - r.top), cutB = Math.max(0, r.bottom - bot);
        const clip = `inset(${cutT}px 0 ${cutB}px 0 round 26px)`;
        f.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border:0;visibility:${e.state === "ready" && r.bottom > top && r.top < bot ? "visible" : "hidden"};pointer-events:auto;clip-path:${clip}`;
        if (o) { o.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;clip-path:${clip};pointer-events:none;z-index:21`; }
      }
      raf = requestAnimationFrame(place);
    };
    raf = requestAnimationFrame(place);
    return () => { cancelAnimationFrame(raf); e.sub = null; e.onClick = null; park(e.iframe); };
  }, [on, layer, m.uid]);

  const key = sel ? partKey(sel.name) : "";
  const match = key ? parts.find((p) => key === p.key || key.startsWith(p.key + "-") || p.key.startsWith(key + "-")) : undefined;
  const hideSel = () => { if (!sel || !api.current) return; api.current.hide(sel.id); hidden.current.push(sel.id); setHiddenN(hidden.current.length); setSel(null); };
  const showAll = () => { hidden.current.forEach((id) => api.current?.show(id)); hidden.current.length = 0; setHiddenN(0); };
  const focusOn = (st: { id: number; name: string; key: string }) => {
    const a = api.current; if (!a) return; showAll();
    const list = Object.values(nodes.current) as any[]; const matches = list.filter((n) => n.name && partKey(String(n.name)) === st.key); if (!matches.length) return;
    const parent = new Map<number, number>(); const kids = new Map<number, number[]>();
    const link = (p: number, c: number) => { parent.set(c, p); kids.set(p, [...(kids.get(p) ?? []), c]); };
    for (const n of list) { const p = n.parentInstanceID ?? n.parent?.instanceID ?? n.parentID; if (p != null) link(p, n.instanceID); for (const c of n.children ?? []) { const cid = typeof c === "object" ? c.instanceID : c; if (cid != null && !parent.has(cid)) link(n.instanceID, cid); } }
    const keep = new Set<number>(); const anc = new Set<number>(); const down = (id: number) => { keep.add(id); (kids.get(id) ?? []).forEach(down); };
    for (const n of matches) { down(n.instanceID); let p = parent.get(n.instanceID); while (p != null && !anc.has(p)) { anc.add(p); keep.add(p); p = parent.get(p); } }
    const toHide: number[] = []; anc.forEach((aid) => (kids.get(aid) ?? []).forEach((c) => { if (!keep.has(c)) toHide.push(c); }));
    let i = 0; const step = () => { const end = Math.min(i + 60, toHide.length); for (; i < end; i++) { a.hide(toHide[i]); hidden.current.push(toHide[i]); } setHiddenN(hidden.current.length); if (i < toHide.length) setTimeout(step, 0); }; step();
    setSel({ id: matches[0].instanceID, name: st.name }); setOpenList(false);
  };
  const shown = structs.filter((x) => !q.trim() || x.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 80);
  const pretty = (n: string) => n.replace(/\.(l|r)$/i, (x) => (x.toLowerCase() === ".l" ? " (left)" : " (right)"));

  return (<div className="space-y-4">
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden><filter id="sk-knock" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -40 -40 -40 0 115" /></filter></svg>
    <div className="atlas-tabs" role="tablist" aria-label="Body systems">
      {LAYERS.map((l) => <button key={l.key} role="tab" aria-selected={layer === l.key} title={l.hint} className={`atlas-tab ${layer === l.key ? "on" : ""}`} onClick={() => setLayer(l.key)}>{l.label}</button>)}
    </div>
    <div className="atlas-box" ref={slot}>
      {!on && <button type="button" className="m3d-play" onClick={() => setOn(true)} aria-label="Open the 3D atlas">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={m.thumb} alt="" /><span>Tap to explore in 3D</span></button>}
      {on && state === "loading" && <div className="atlas-wait" aria-live="polite"><span className="atlas-spin" aria-hidden /><span>Loading the model</span></div>}
    </div>
    {on && typeof document !== "undefined" && createPortal(<div ref={ovr} className="atlas-ov">
            {on && state === "noapi" && <div className="atlas-hint">The 3D viewer could not start. Check your connection.</div>}
      {on && state === "ready" && !sel && hint && <div className="atlas-hint">Drag to rotate · pinch to zoom · tap a part</div>}
      {hiddenN > 0 && <button type="button" className="atlas-reset" onClick={showAll}>Show all ({hiddenN})</button>}
      {sel && <div className="atlas-sheet">
        <div className="nm"><small>Selected</small>{pretty(sel.name)}</div>
        <div className="atlas-actions">
          {match && <Link className="btn btn-theme !min-h-10 !text-xs" href={`/atlas/quiz?part=${match.key}`}>Quiz me</Link>}
          <button type="button" className="atlas-ghost" onClick={hideSel}>Hide</button>
        </div></div>}
    </div>, document.body)}
    <p className="text-[11px] font-semibold text-muted text-center">3D models by <a className="text-info font-black" href="https://sketchfab.com/Z-Anatomy" target="_blank" rel="noopener noreferrer">Z-Anatomy</a> (BodyParts3D), <a className="text-info font-black" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a></p>
  </div>);
}

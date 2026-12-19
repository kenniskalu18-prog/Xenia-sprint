"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MODELS3D } from "@/lib/models3d";

/* eslint-disable @typescript-eslint/no-explicit-any */
const API_SRC = "https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js";
let apiPromise: Promise<void> | null = null;
const loadApi = () => (apiPromise ??= new Promise<void>((res, rej) => {
  if ((window as any).Sketchfab) return res();
  const s = document.createElement("script"); s.src = API_SRC; s.onload = () => res(); s.onerror = () => { apiPromise = null; rej(new Error("api")); }; document.head.appendChild(s);
}));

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
  const frame = useRef<HTMLIFrameElement>(null);
  const api = useRef<any>(null);
  const nodes = useRef<Record<string, any>>({});
  const hidden = useRef<number[]>([]);
  const m = MODELS3D[layer];

  useEffect(() => {
    if (!on) return;
    let dead = false; setState("loading"); setSel(null); hidden.current = []; setHiddenN(0);
    loadApi().then(() => {
      if (dead || !frame.current) return;
      const client = new (window as any).Sketchfab(frame.current);
      client.init(m.uid, {
        success(a: any) {
          api.current = a; a.start();
          a.addEventListener("viewerready", () => {
            if (dead) return; setState("ready");
            // Match the app theme: a dark stage in dark and black, the usual light stage otherwise.
            const th = document.documentElement.getAttribute("data-theme");
            if (th === "dark" || th === "black") {
              const col = th === "black" ? [0.03, 0.03, 0.04, 1] : [0.1, 0.12, 0.24, 1];
              try { a.setBackground({ color: col }, (e: unknown) => { if (e) frame.current?.classList.add("sk-knock"); }); } catch { frame.current?.classList.add("sk-knock"); }
            }
            a.getNodeMap((err: unknown, map: Record<string, any>) => {
              if (err || !map) return; nodes.current = map;
              const seen = new Set<string>(); const out: { id: number; name: string; key: string }[] = [];
              for (const n of Object.values(map) as any[]) {
                const nm = n?.name ? String(n.name).trim() : ""; if (!nm || nm.length < 3 || /^(geometry|group|root|object|mesh|node|matrixtransform|scene|cube|plane|sphere)\b/i.test(nm) || /^[a-z]*\d+$/i.test(nm)) continue;
                const k = partKey(nm); if (!k || seen.has(k)) continue; seen.add(k); out.push({ id: n.instanceID, name: nm.replace(/\.(l|r)$/i, ""), key: k });
              }
              out.sort((x, y) => x.name.localeCompare(y.name)); setStructs(out.slice(0, 700));
            });
            a.addEventListener("click", (info: any) => {
              if (!info || info.instanceID == null) { setSel(null); return; }
              let id = info.instanceID; let n = nodes.current[id];
              // climb to the nearest named ancestor if the clicked mesh itself has no useful name
              const parentOf = (x: any) => x?.parentInstanceID ?? x?.parent?.instanceID;
              let guard = 0; while ((!n || !n.name) && guard++ < 6) { id = parentOf(n); n = id != null ? nodes.current[id] : null; if (id == null) break; }
              setSel(n?.name ? { id, name: String(n.name) } : null);
            }, { pick: "slow" });
          });
        },
        error() { setState("noapi"); },
        dnt: 1, ui_hint: 0, autostart: 1, transparent: 1, ui_infos: 0, ui_watermark: 0, ui_stop: 0, ui_ar: 0,
      });
    }).catch(() => setState("noapi"));
    return () => { dead = true; };
  }, [on, layer, m.uid]);

  const key = sel ? partKey(sel.name) : "";
  const match = key ? parts.find((p) => key === p.key || key.startsWith(p.key + "-") || p.key.startsWith(key + "-")) : undefined;
  const hideSel = () => { if (!sel || !api.current) return; api.current.hide(sel.id); hidden.current.push(sel.id); setHiddenN(hidden.current.length); setSel(null); };
  const showAll = () => { hidden.current.forEach((id) => api.current?.show(id)); hidden.current = []; setHiddenN(0); };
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
    <div className="atlas-box">
      {on ? <iframe key={layer} ref={frame} title={`3D atlas: ${m.name}`} allow="autoplay; fullscreen; xr-spatial-tracking" allowFullScreen />
        : <button type="button" className="m3d-play" onClick={() => setOn(true)} aria-label="Open the 3D atlas">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={m.thumb} alt="" /><span>Tap to explore in 3D</span></button>}
      {on && state === "loading" && <div className="atlas-hint">Loading the model…</div>}
      {on && state === "noapi" && <div className="atlas-hint">The 3D viewer could not start. Check your connection.</div>}
      {on && state === "ready" && !sel && hint && <div className="atlas-hint">Drag to rotate · pinch to zoom · tap a part</div>}
      {hiddenN > 0 && <button type="button" className="atlas-reset" onClick={showAll}>Show all ({hiddenN})</button>}
      {sel && <div className="atlas-sheet">
        <div className="nm"><small>Selected</small>{pretty(sel.name)}</div>
        <div className="atlas-actions">
          {match && <Link className="btn btn-theme !min-h-10 !text-xs" href={`/atlas/quiz?part=${match.key}`}>Quiz me</Link>}
          <button type="button" className="atlas-ghost" onClick={hideSel}>Hide</button>
        </div></div>}
    </div>
    <p className="text-[11px] font-semibold text-muted text-center">3D models by <a className="text-info font-black" href="https://sketchfab.com/Z-Anatomy" target="_blank" rel="noopener noreferrer">Z-Anatomy</a> (BodyParts3D), <a className="text-info font-black" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a></p>
  </div>);
}

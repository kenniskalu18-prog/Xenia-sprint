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
  const [on, setOn] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "ready" | "noapi">("idle");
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
            a.getNodeMap((err: unknown, map: Record<string, any>) => { if (!err && map) nodes.current = map; });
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
        dnt: 1, ui_hint: 0, autostart: 1,
      });
    }).catch(() => setState("noapi"));
    return () => { dead = true; };
  }, [on, layer, m.uid]);

  const key = sel ? partKey(sel.name) : "";
  const match = key ? parts.find((p) => key === p.key || key.startsWith(p.key + "-") || p.key.startsWith(key + "-")) : undefined;
  const hideSel = () => { if (!sel || !api.current) return; api.current.hide(sel.id); hidden.current.push(sel.id); setHiddenN(hidden.current.length); setSel(null); };
  const showAll = () => { hidden.current.forEach((id) => api.current?.show(id)); hidden.current = []; setHiddenN(0); };
  const pretty = (n: string) => n.replace(/\.(l|r)$/i, (x) => (x.toLowerCase() === ".l" ? " (left)" : " (right)"));

  return (<div className="space-y-4">
    <div className="atlas-chips" role="tablist" aria-label="Body systems">
      {LAYERS.map((l) => <button key={l.key} role="tab" aria-selected={layer === l.key} className={`atlas-chip ${layer === l.key ? "on" : ""}`} onClick={() => { setLayer(l.key); setOn(on); }}><b>{l.label}</b><small>{l.hint}</small></button>)}
    </div>
    <div className="atlas-box">
      {on ? <iframe key={layer} ref={frame} title={`3D atlas: ${m.name}`} allow="autoplay; fullscreen; xr-spatial-tracking" allowFullScreen />
        : <button type="button" className="m3d-play" onClick={() => setOn(true)} aria-label="Open the 3D atlas">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={m.thumb} alt="" /><span>Tap to open the 3D atlas</span></button>}
    </div>
    {on && state === "loading" && <p className="m3d-note">Loading the model. It is large, so give it a moment.</p>}
    {on && state === "noapi" && <p className="m3d-note">The 3D viewer could not start on this device. Check your connection and try again.</p>}
    {on && state === "ready" && !sel && <p className="m3d-note">Drag to rotate, pinch to zoom, two fingers to move. Tap any structure to name it.</p>}
    {sel && <div className="atlas-sel">
      <div className="text-xs font-black uppercase tracking-widest text-muted">Selected</div>
      <div className="text-xl font-black leading-tight">{pretty(sel.name)}</div>
      <div className="flex flex-wrap gap-2 mt-2">
        {match ? <Link className="btn btn-theme !min-h-10 !text-xs" href={`/atlas/quiz?part=${match.key}`}>Quiz me on this ({match.n})</Link>
          : <span className="text-sm font-bold text-muted self-center">No quiz for this part yet.</span>}
        <button type="button" className="btn !min-h-10 !text-xs" onClick={hideSel}>Hide this part</button>
      </div></div>}
    {hiddenN > 0 && <button type="button" className="btn !min-h-10 !text-xs w-full" onClick={showAll}>Show everything again ({hiddenN} hidden)</button>}
    <p className="text-xs font-semibold text-muted">3D models “{m.name}” and the other Atlas layers by <a className="text-info font-black" href="https://sketchfab.com/Z-Anatomy" target="_blank" rel="noopener noreferrer">Z-Anatomy</a>, based on BodyParts3D, <a className="text-info font-black" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>.</p>
  </div>);
}

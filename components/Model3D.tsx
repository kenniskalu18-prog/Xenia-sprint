"use client";
import { useEffect, useRef, useState } from "react";
import { MODELS3D } from "@/lib/models3d";

/* eslint-disable @typescript-eslint/no-explicit-any */
const API_SRC = "https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js";
let apiPromise: Promise<void> | null = null;
const loadApi = () => (apiPromise ??= new Promise<void>((res, rej) => {
  if ((window as any).Sketchfab) return res();
  const s = document.createElement("script"); s.src = API_SRC; s.onload = () => res(); s.onerror = () => { apiPromise = null; rej(new Error("api")); }; document.head.appendChild(s);
}));

/** Embedded Z-Anatomy model. With `focus`, every part except the matching structures is hidden, so the learner sees only that part. */
export function Model3D({ modelKey, focus, caption }: { modelKey: string; focus?: string[]; caption?: string }) {
  const m = MODELS3D[modelKey];
  const frame = useRef<HTMLIFrameElement>(null);
  const api = useRef<any>(null);
  const hidden = useRef<number[]>([]);
  const [on, setOn] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "ready" | "nomatch" | "noapi">("idle");
  const [isolated, setIsolated] = useState(true);
  const wantFocus = !!focus?.length;
  const focusKey = (focus ?? []).join("|");

  useEffect(() => {
    if (!on || !m) return;
    let dead = false; setState("loading");
    if (!wantFocus) return; // plain embed needs no script
    loadApi().then(() => {
      if (dead || !frame.current) return;
      const client = new (window as any).Sketchfab(frame.current);
      client.init(m.uid, {
        success(a: any) {
          api.current = a; a.start();
          a.addEventListener("viewerready", () => {
            if (dead) return;
            a.getNodeMap((err: unknown, nodes: Record<string, any>) => {
              if (err || !nodes) { setState("noapi"); return; }
              const list = Object.values(nodes) as any[];
              const pats = (focus ?? []).map((f) => f.toLowerCase());
              const matches = list.filter((n) => n.name && pats.some((p) => String(n.name).toLowerCase().includes(p)));
              if (!matches.length) { setState("nomatch"); return; }
              const parent = new Map<number, number>(); const kids = new Map<number, number[]>();
              const link = (p: number, c: number) => { parent.set(c, p); kids.set(p, [...(kids.get(p) ?? []), c]); };
              for (const n of list) {
                const p = n.parentInstanceID ?? n.parent?.instanceID ?? n.parentID;
                if (p != null) link(p, n.instanceID);
                for (const c of n.children ?? []) { const cid = typeof c === "object" ? c.instanceID : c; if (cid != null && !parent.has(cid)) link(n.instanceID, cid); }
              }
              const keep = new Set<number>(); const ancestors = new Set<number>();
              const down = (id: number) => { keep.add(id); (kids.get(id) ?? []).forEach(down); };
              for (const n of matches) { down(n.instanceID); let p = parent.get(n.instanceID); while (p != null && !ancestors.has(p)) { ancestors.add(p); keep.add(p); p = parent.get(p); } }
              const toHide: number[] = [];
              if (parent.size) { ancestors.forEach((aid) => (kids.get(aid) ?? []).forEach((c) => { if (!keep.has(c)) toHide.push(c); })); }
              else list.forEach((n) => { if (!keep.has(n.instanceID) && /geometry/i.test(String(n.type))) toHide.push(n.instanceID); });
              hidden.current = toHide;
              let i = 0; const step = () => { const end = Math.min(i + 60, toHide.length); for (; i < end; i++) a.hide(toHide[i]); if (i < toHide.length) setTimeout(step, 0); else setState("ready"); }; step();
            });
          });
        },
        error() { setState("noapi"); },
        dnt: 1, ui_hint: 0, autostart: 1,
      });
    }).catch(() => setState("noapi"));
    return () => { dead = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, m, wantFocus, focusKey]);

  if (!m) return null;
  const toggle = () => {
    const a = api.current; if (!a) return;
    hidden.current.forEach((id) => (isolated ? a.show(id) : a.hide(id))); setIsolated(!isolated);
  };
  const src = `https://sketchfab.com/models/${m.uid}/embed?dnt=1&ui_hint=0${wantFocus ? "&api_version=1" : "&autostart=1"}`;
  return (<figure className="m3d">
    <div className="m3d-box">
      {on ? <iframe ref={frame} title={`3D model: ${m.name}`} src={wantFocus ? undefined : src} allow="autoplay; fullscreen; xr-spatial-tracking" allowFullScreen />
        : <button type="button" className="m3d-play" onClick={() => setOn(true)} aria-label="Load the 3D model">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={m.thumb} alt="" loading="lazy" /><span>Tap to load 3D model</span></button>}
    </div>
    {on && state === "loading" && <div className="m3d-note">Loading the 3D model. It is large, so give it a moment.</div>}
    {on && state === "noapi" && <div className="m3d-note">The 3D viewer could not start on this device. Check your connection and try again.</div>}
    {on && state === "nomatch" && <div className="m3d-note">Could not isolate this structure, so the whole body is shown.</div>}
    {wantFocus && state === "ready" && hidden.current.length > 0 && <button type="button" className="btn !min-h-10 !text-xs w-full mt-2" onClick={toggle}>{isolated ? "Show the whole body" : "Show only the highlighted part"}</button>}
    <figcaption className="text-xs font-semibold text-muted mt-1.5">{caption ? `${caption} ` : ""}3D model “{m.name}” by <a className="text-info font-black" href={`https://sketchfab.com/3d-models/${m.uid}`} target="_blank" rel="noopener noreferrer">Z-Anatomy</a>, <a className="text-info font-black" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>.</figcaption>
  </figure>);
}

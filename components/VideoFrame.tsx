"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global { interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void } }
let apiReady: Promise<void> | null = null;
const loadApi = () => (apiReady ??= new Promise<void>((res) => {
  if (window.YT?.Player) return res();
  const prev = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = () => { prev?.(); res(); };
  const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(s);
}));

const P = {
  full: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
  exit: "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5",
  rot: "M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5",
  back: "M15 5l-7 7 7 7",
  cc: "M4 6h16v12H4zM8 11h2M14 11h2M8 14h3M13 14h3",
};
const Ic = ({ d, s = 20, fill }: { d: string; s?: number; fill?: boolean }) => <svg width={s} height={s} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
const tm = (n: number) => { n = Math.max(0, Math.floor(n || 0)); const h = Math.floor(n / 3600), m = Math.floor((n % 3600) / 60), s = n % 60; return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`; };
const RATES = [1, 1.25, 1.5, 2, 0.75];

/**
 * YouTube player that never leaves the app. The player's own bar is off; the app draws the controls so they behave like a video site:
 * tap the picture to show or hide them, previous and next follow the library order, and full screen is drawn by the app itself
 * (turned to landscape when the phone is upright) with the full-screen button at the bottom right.
 */
export function VideoFrame({ id, title, autoplay, flat, back, prev: prevProp, next: nextProp }: { id: string; title: string; autoplay?: boolean; flat?: boolean; back?: string; prev?: string | null; next?: string | null }) {
  const router = useRouter();
  const host = useRef<HTMLDivElement>(null);
  const pl = useRef<any>(null);
  const hideT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [ready, setReady] = useState(false);
  const [state, setState] = useState(-1);
  const [cur, setCur] = useState(0);
  const [dur, setDur] = useState(0);
  const [drag, setDrag] = useState<number | null>(null);
  const [show, setShow] = useState(true);
  const [full, setFull] = useState(false);
  const [rot, setRot] = useState(false);
  const [cc, setCc] = useState(false);
  const [rate, setRate] = useState(0);
  const [poster, setPoster] = useState(true);
  const playing = state === 1 || state === 3;
  const [order, setOrder] = useState<string[] | null>(null);
  useEffect(() => { try { const o = JSON.parse(sessionStorage.getItem("vorder") ?? "null"); if (Array.isArray(o)) setOrder(o); } catch { /* ignore */ } }, []);
  // The library's own order wins: the next video is the one listed after this one in the library.
  const at = order ? order.indexOf(id) : -1;
  const prev = at >= 0 ? (at > 0 ? order![at - 1] : null) : prevProp;
  const next = at >= 0 ? (at < order!.length - 1 ? order![at + 1] : null) : nextProp;
  const nav = prev !== undefined || next !== undefined;

  const href = useCallback((to: string) => `/view?k=video&id=${to}&b=${encodeURIComponent(back ?? "/library")}&a=1`, [back]);
  const loaded = useRef(id);
  // Switch inside the same player, straight from the tap, so the phone lets it play at once. The page then follows to show the new title.
  const go = useCallback((to: string) => { try { pl.current?.loadVideoById?.(to); loaded.current = to; setState(3); setCur(0); } catch { /* ignore */ } router.replace(href(to)); }, [router, href]);
  const reveal = useCallback(() => { clearTimeout(hideT.current); setShow(true); }, []);

  useEffect(() => {
    let dead = false;
    loadApi().then(() => {
      if (dead || !host.current) return;
      pl.current = new window.YT.Player(host.current, {
        videoId: loaded.current, width: "100%", height: "100%",
        playerVars: { controls: 0, disablekb: 1, fs: 0, rel: 0, modestbranding: 1, playsinline: 1, iv_load_policy: 3, autoplay: autoplay ? 1 : 0, origin: window.location.origin },
        events: {
          onReady: (e: any) => { if (dead) return; setReady(true); setDur(e.target.getDuration?.() ?? 0); if (autoplay) { try { e.target.playVideo(); } catch { /* ignore */ } } },
          onStateChange: (e: any) => { setState(e.data); if (e.data === 1) { setDur(e.target.getDuration?.() ?? 0); } },
        },
      });
    });
    return () => { dead = true; clearTimeout(hideT.current); try { pl.current?.destroy?.(); } catch { /* ignore */ } pl.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // The address changed some other way (browser back, a link): load that video in the same player and play it.
  useEffect(() => { if (ready && loaded.current !== id) { try { pl.current?.loadVideoById?.(id); } catch { /* ignore */ } loaded.current = id; setCur(0); } }, [id, ready]);

  // Controls clear away once when play starts, then only the viewer's taps show or hide them. They show whenever the video pauses.
  const started = useRef(false);
  useEffect(() => { clearTimeout(hideT.current); if (!playing) { setShow(true); return; } if (!started.current) { started.current = true; hideT.current = setTimeout(() => setShow(false), 1200); } }, [playing]);
  useEffect(() => { started.current = false; setPoster(true); }, [id]);
  useEffect(() => { if (state === 1) setPoster(false); }, [state]);
  // Keep the clock in step.
  useEffect(() => {
    if (!ready) return;
    const t = setInterval(() => { try { const p = pl.current; if (p?.getCurrentTime && drag === null) { setCur(p.getCurrentTime()); const d = p.getDuration(); if (d) setDur(d); } } catch { /* ignore */ } }, 400);
    return () => clearInterval(t);
  }, [ready, drag]);
  // Play on to the next video in the library order.
  useEffect(() => { if (state === 0 && next) go(next); }, [state, next, go]);
  // Coming back from next or previous in full screen keeps full screen.
  useEffect(() => { try { const v = sessionStorage.getItem("vf"); if (v && autoplay) { const o = JSON.parse(v); if (o.full) { setFull(true); setRot(!!o.rot); } } sessionStorage.removeItem("vf"); } catch { /* ignore */ } }, [autoplay]);
  // Full screen: paint the status bar area black too (theme colour, safe area and page background).
  useEffect(() => {
    if (!full) return;
    const tc = document.querySelector('meta[name="theme-color"]'); const vp = document.querySelector('meta[name="viewport"]');
    const tcOld = tc?.getAttribute("content") ?? null; const vpOld = vp?.getAttribute("content") ?? null;
    const bg = document.documentElement.style.background; const bb = document.body.style.background;
    tc?.setAttribute("content", "#000000"); if (vp && vpOld && !/viewport-fit/.test(vpOld)) vp.setAttribute("content", `${vpOld}, viewport-fit=cover`);
    document.documentElement.style.background = "#000"; document.body.style.background = "#000";
    return () => { if (tc && tcOld !== null) tc.setAttribute("content", tcOld); if (vp && vpOld !== null) vp.setAttribute("content", vpOld); document.documentElement.style.background = bg; document.body.style.background = bb; };
  }, [full]);
  useEffect(() => {
    if (!full) return;
    const o = document.body.style.overflow; document.body.style.overflow = "hidden";
    const f = () => { if (window.innerWidth > window.innerHeight) setRot(false); };
    window.addEventListener("resize", f); window.addEventListener("orientationchange", f);
    return () => { document.body.style.overflow = o; window.removeEventListener("resize", f); window.removeEventListener("orientationchange", f); };
  }, [full]);

  const toggle = () => { const p = pl.current; if (!p) return; if (playing) p.pauseVideo(); else p.playVideo(); reveal(); };
  const seekBy = (d: number) => { const p = pl.current; if (!p) return; const t = Math.max(0, Math.min(dur || 1e9, p.getCurrentTime() + d)); p.seekTo(t, true); setCur(t); reveal(); };
  const doPrev = () => { if (cur > 3 || !prev) { pl.current?.seekTo(0, true); setCur(0); reveal(); } else go(prev); };
  const toggleCc = () => { const p = pl.current; try { if (cc) p.unloadModule("captions"); else p.loadModule("captions"); } catch { /* ignore */ } setCc(!cc); reveal(); };
  const cycleRate = () => { const n = (rate + 1) % RATES.length; try { pl.current?.setPlaybackRate(RATES[n]); } catch { /* ignore */ } setRate(n); reveal(); };
  const openFull = () => { setRot(window.innerHeight > window.innerWidth); setFull(true); reveal(); };
  const closeFull = () => { setFull(false); setRot(false); reveal(); };

  const btn = "grid place-items-center rounded-full bg-black/55 text-white active:scale-95 transition-transform";
  const box: React.CSSProperties | undefined = full ? (rot ? { position: "fixed", zIndex: 80, top: 0, left: "100vw", width: "100dvh", height: "100vw", transform: "rotate(90deg)", transformOrigin: "top left", background: "#000" } : { position: "fixed", zIndex: 80, inset: 0, background: "#000" }) : undefined;
  const shown = show;
  const pct = dur ? Math.min(100, ((drag ?? cur) / dur) * 100) : 0;

  return (<div className="space-y-1.5">
    {full && <div className="sec-vid" />}
    <div className={full ? "" : `sec-vid relative ${flat ? "!rounded-none" : ""}`} style={box} aria-label={title}>
      <div className="absolute inset-0 [&_iframe]:!w-full [&_iframe]:!h-full [&_iframe]:!object-contain pointer-events-none"><div ref={host} /></div>
      {poster && (/* eslint-disable-next-line @next/next/no-img-element */ <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" className="absolute inset-0 z-[5] w-full h-full object-cover pointer-events-none" />)}
      <div className="absolute inset-0 z-10 select-none" onClick={() => { clearTimeout(hideT.current); setShow((v) => !v); }}>
        <div className="absolute inset-0 transition-opacity duration-200 pointer-events-none" style={{ opacity: shown ? 1 : 0, background: "linear-gradient(to bottom,rgba(0,0,0,.55),rgba(0,0,0,.15) 35%,rgba(0,0,0,.15) 60%,rgba(0,0,0,.65))" }} />
        <div className="absolute inset-0 transition-opacity duration-200" style={{ opacity: shown ? 1 : 0, pointerEvents: shown ? "none" : "none" }}>
          {/* top row */}
          <div className="absolute left-2 right-2 flex items-center justify-between" style={{ pointerEvents: shown ? "auto" : "none", top: full && !rot ? "calc(env(safe-area-inset-top,0px) + 14px)" : "8px", left: full && rot ? "calc(env(safe-area-inset-top,0px) + 12px)" : undefined }} onClick={(e) => e.stopPropagation()}>
            {full ? <button type="button" aria-label="Exit full screen" onClick={closeFull} className={`${btn} w-9 h-9`}><Ic d={P.back} /></button>
              : back ? <button type="button" aria-label="Back" onClick={() => router.push(back)} onPointerEnter={() => router.prefetch(back)} className={`${btn} w-9 h-9`}><Ic d={P.back} /></button> : <span />}
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Playback speed" onClick={cycleRate} className={`${btn} h-9 min-w-9 px-2 text-xs font-black`}>{RATES[rate]}x</button>
              <button type="button" aria-label="Captions" aria-pressed={cc} onClick={toggleCc} className={`${btn} w-9 h-9`} style={cc ? { background: "#fff", color: "#000" } : undefined}><Ic d={P.cc} s={18} /></button>
              {full && <button type="button" aria-label="Rotate" onClick={() => { setRot((r) => !r); reveal(); }} className={`${btn} w-9 h-9`}><Ic d={P.rot} /></button>}
            </div>
          </div>
          {/* centre row */}
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-center gap-8" style={{ pointerEvents: shown ? "auto" : "none" }} onClick={(e) => e.stopPropagation()}>
            {nav && <button type="button" aria-label="Previous video" onClick={doPrev} className={`${btn} w-11 h-11`}><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M6 5h2.5v14H6zM20 5v14L9.5 12z" /></svg></button>}
            <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={toggle} className={`${btn} w-16 h-16`}>{playing ? <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg> : <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M7 4v16l13-8z" /></svg>}</button>
            {nav && <button type="button" aria-label="Next video" disabled={!next} onClick={() => next && go(next)} className={`${btn} w-11 h-11 disabled:opacity-35`}><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M15.5 5H18v14h-2.5zM4 5v14l10.5-7z" /></svg></button>}
          </div>
          {/* bottom row */}
          <div className="absolute left-3 right-2 bottom-1.5 flex items-center gap-2 text-white" style={{ pointerEvents: shown ? "auto" : "none", bottom: full && !rot ? "calc(env(safe-area-inset-bottom,0px) + 6px)" : undefined }} onClick={(e) => e.stopPropagation()}>
            <span className="text-xs font-bold tabular-nums w-[5.2rem] shrink-0">{tm(drag ?? cur)} / {tm(dur)}</span>
            <input type="range" min={0} max={Math.max(1, Math.floor(dur))} step={1} value={Math.floor(drag ?? cur)} aria-label="Seek" className="vf-seek flex-1 min-w-0" style={{ ["--p" as string]: `${pct}%` }}
              onChange={(e) => { setDrag(Number(e.target.value)); clearTimeout(hideT.current); }}
              onPointerUp={() => { if (drag !== null) { pl.current?.seekTo(drag, true); setCur(drag); setDrag(null); reveal(); } }}
              onTouchEnd={() => { if (drag !== null) { pl.current?.seekTo(drag, true); setCur(drag); setDrag(null); reveal(); } }} />
            <button type="button" aria-label={full ? "Exit full screen" : "Full screen"} onClick={full ? closeFull : openFull} className={`${btn} w-9 h-9 shrink-0`}><Ic d={full ? P.exit : P.full} /></button>
          </div>
        </div>
      </div>
    </div>
  </div>);
}

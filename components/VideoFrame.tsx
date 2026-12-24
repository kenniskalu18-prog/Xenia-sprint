"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { setLibraryDoneAction } from "@/app/(app)/actions";

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global { interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void } }
let apiReady: Promise<void> | null = null;
const loadApi = () => (apiReady ??= new Promise<void>((res) => {
  if (window.YT?.Player) return res();
  const prev = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = () => { prev?.(); res(); };
  const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(s);
}));

/** Load the YouTube player code and open the connections early, so a video starts the moment it is tapped. */
export function warmVideo() {
  if (typeof document === "undefined") return;
  for (const h of ["https://www.youtube.com", "https://i.ytimg.com", "https://s.ytimg.com", "https://www.google.com"]) { if (!document.querySelector(`link[data-warm="${h}"]`)) { const l = document.createElement("link"); l.rel = "preconnect"; l.href = h; l.dataset.warm = h; document.head.appendChild(l); } }
  void loadApi();
}

const P = {
  full: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
  exit: "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5",
  rot: "M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5",
  back: "M15 5l-7 7 7 7",
  cc: "M4 6h16v12H4zM8 11h2M14 11h2M8 14h3M13 14h3",
};
const Ic = ({ d, s = 20, fill }: { d: string; s?: number; fill?: boolean }) => <svg width={s} height={s} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
const tm = (n: number) => { n = Math.max(0, Math.floor(n || 0)); const h = Math.floor(n / 3600), m = Math.floor((n % 3600) / 60), s = n % 60; return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`; };
const RATES = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 3];
/** Where this learner stopped in a video, kept on the device so the video carries on from there. */
const savedAt = (v: string) => { try { const n = Number(localStorage.getItem(`vpos:${v}`)); return n > 5 ? n : 0; } catch { return 0; } };
const keepAt = (v: string, t: number, d?: number) => { try { if (t > 5) { localStorage.setItem(`vpos:${v}`, String(Math.floor(t))); if (d && d > 0) localStorage.setItem(`vfrac:${v}`, String(Math.min(1, t / d).toFixed(3))); } } catch { /* ignore */ } };

/**
 * YouTube player that never leaves the app. The player's own bar is off; the app draws the controls so they behave like a video site:
 * tap the picture to show or hide them, previous and next follow the library order, and full screen is drawn by the app itself
 * (turned to landscape when the phone is upright) with the full-screen button at the bottom right.
 */
export function VideoFrame({ mask, id, title, autoplay, flat, back, prev: prevProp, next: nextProp, local, onEnd }: { mask?: boolean; onEnd?: () => void; local?: (to: string) => void; id: string; title: string; autoplay?: boolean; flat?: boolean; back?: string; prev?: string | null; next?: string | null }) {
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
  const [cc, setCcS] = useState(() => { try { return typeof localStorage !== "undefined" && localStorage.getItem("xs-cc") === "1"; } catch { return false; } });
  const ccRef = useRef(cc);
  const setCc = (v: boolean) => { ccRef.current = v; setCcS(v); try { localStorage.setItem("xs-cc", v ? "1" : "0"); } catch { /* ignore */ } };
  /** YouTube turns its own captions back on after a seek or a new video; keep them as the learner chose. */
  const applyCc = (tries = 0) => {
    const p = pl.current; if (!p) return;
    try {
      if (!ccRef.current) { p.unloadModule?.("captions"); p.setOption?.("captions", "track", {}); return; }
      p.loadModule?.("captions");
      const list = p.getOption?.("captions", "tracklist") as { languageCode?: string }[] | undefined;
      if (list && list.length) { const t = list.find((x) => x.languageCode?.startsWith("en")) ?? list[0]; p.setOption?.("captions", "track", { languageCode: t.languageCode }); }
      else { try { p.setOption?.("captions", "track", { languageCode: "en" }); } catch { /* ignore */ } if (tries < 16) setTimeout(() => { if (ccRef.current) applyCc(tries + 1); }, 700); }
    } catch { /* ignore */ }
  };
  const [rate, setRate] = useState(2);
  const [speedOpen, setSpeedOpen] = useState(false);
  const [poster, setPoster] = useState(true);
  const [fx, setFx] = useState<{ side: number; n: number } | null>(null);
  const [fast, setFast] = useState(false);
  const tap = useRef({ t: 0, side: 0, seeking: false, timer: undefined as ReturnType<typeof setTimeout> | undefined, lp: undefined as ReturnType<typeof setTimeout> | undefined, held: false, fxT: undefined as ReturnType<typeof setTimeout> | undefined, n: 0 });
  const playing = state === 1 || state === 3;
  const [order, setOrder] = useState<string[] | null>(null);
  useEffect(() => { try { const o = JSON.parse(sessionStorage.getItem("vorder") ?? "null"); if (Array.isArray(o)) setOrder(o); } catch { /* ignore */ } }, []);
  // The library's own order wins: the next video is the one listed after this one in the library.
  const at = order && !local ? order.indexOf(id) : -1;
  const prev = at >= 0 ? (at > 0 ? order![at - 1] : null) : prevProp;
  const next = at >= 0 ? (at < order!.length - 1 ? order![at + 1] : null) : nextProp;
  const nav = prev !== undefined || next !== undefined;

  const href = useCallback((to: string) => `/view?k=video&id=${to}&b=${encodeURIComponent(back ?? "/library")}&a=1`, [back]);
  const loaded = useRef(id);
  // Switch inside the same player, straight from the tap, so the phone lets it play at once. The page then follows to show the new title.
  const go = useCallback((to: string) => { try { pl.current?.loadVideoById?.({ videoId: to, startSeconds: savedAt(to) }); loaded.current = to; setState(3); setCur(0); } catch { /* ignore */ } if (local) local(to); else router.replace(href(to)); }, [router, href, local]);
  const playingRef = useRef(false);
  const reveal = useCallback(() => { clearTimeout(hideT.current); setShow(true); if (playingRef.current) hideT.current = setTimeout(() => setShow(false), 2500); }, []);

  useEffect(() => {
    let dead = false;
    loadApi().then(() => {
      if (dead || !host.current) return;
      pl.current = new window.YT.Player(host.current, {
        videoId: loaded.current, width: "100%", height: "100%",
        playerVars: { cc_load_policy: cc ? 1 : 0, cc_lang_pref: "en", hl: "en", controls: 0, disablekb: 1, fs: 0, rel: 0, modestbranding: 1, playsinline: 1, iv_load_policy: 3, autoplay: autoplay ? 1 : 0, origin: window.location.origin },
        events: {
          onReady: (e: any) => { if (dead) return; setReady(true); setDur(e.target.getDuration?.() ?? 0); { const sv = savedAt(loaded.current); const d = e.target.getDuration?.() ?? 0; if (sv && (!d || sv < d - 8)) { try { e.target.seekTo(sv, true); setCur(sv); } catch { /* ignore */ } } } if (autoplay || want.current) { try { e.target.playVideo(); } catch { /* ignore */ } } },
          onApiChange: () => { if (ccRef.current) applyCc(); },
          onStateChange: (e: any) => { setState(e.data); if (e.data === 1 || e.data === 3) { applyCc(); setTimeout(() => applyCc(), 400); } if (e.data === 1) { setDur(e.target.getDuration?.() ?? 0); } },
        },
      });
    });
    return () => { dead = true; clearTimeout(hideT.current); try { pl.current?.destroy?.(); } catch { /* ignore */ } pl.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // The address changed some other way (browser back, a link): load that video in the same player and play it.
  useEffect(() => { if (ready && loaded.current !== id) { try { pl.current?.loadVideoById?.({ videoId: id, startSeconds: savedAt(id) }); } catch { /* ignore */ } loaded.current = id; setCur(0); } }, [id, ready]);

  // Controls clear away once when play starts, then only the viewer's taps show or hide them. They show whenever the video pauses.
  const started = useRef(false);
  useEffect(() => { playingRef.current = playing; clearTimeout(hideT.current); if (!playing) { setShow(true); return; } started.current = true; hideT.current = setTimeout(() => setShow(false), 2500); }, [playing]);
  useEffect(() => { started.current = false; setPoster(true); }, [id]);
  useEffect(() => { if (state === 1) setPoster(false); }, [state]);
  // Keep the clock in step.
  useEffect(() => {
    if (!ready) return;
    const t = setInterval(() => { try { const p = pl.current; if (p?.getCurrentTime && drag === null) { const t = p.getCurrentTime(); setCur(t); const d = p.getDuration(); if (d) setDur(d); if (p.getPlayerState?.() === 1) { if (d && t > d - 8) localStorage.setItem(`vfrac:${loaded.current}`, "1"); keepAt(loaded.current, d && t > d - 8 ? 0 : t, d); } } } catch { /* ignore */ } }, 400);
    return () => clearInterval(t);
  }, [ready, drag]);
  // Leaving the app or the page saves the spot at once; a finished video starts over next time.
  useEffect(() => {
    const save = () => { try { const p = pl.current; const t = p?.getCurrentTime?.(); const d = p?.getDuration?.(); if (t > 5) { if (d && t > d - 8) { localStorage.removeItem(`vpos:${loaded.current}`); localStorage.setItem(`vfrac:${loaded.current}`, "1"); } else keepAt(loaded.current, t, d); } } catch { /* ignore */ } };
    const vis = () => { if (document.visibilityState === "hidden") save(); };
    document.addEventListener("visibilitychange", vis); window.addEventListener("pagehide", save);
    return () => { document.removeEventListener("visibilitychange", vis); window.removeEventListener("pagehide", save); save(); };
  }, []);
  useEffect(() => { if (state === 0) { try { localStorage.removeItem(`vpos:${loaded.current}`); } catch { /* ignore */ } } }, [state]);
  // Finishing a video ticks it off in the library.
  useEffect(() => { if (state !== 0) return; try { localStorage.setItem(`vfrac:${id}`, "1"); } catch { /* ignore */ } const m = /^\/library\/([^/?#]+)/.exec(back ?? ""); if (m) { try { const lk = `xs-libdone:${decodeURIComponent(m[1])}`; localStorage.setItem(lk, JSON.stringify({ ...JSON.parse(localStorage.getItem(lk) ?? "{}"), [`video-${id}`]: 1 })); } catch { /* ignore */ } }
    if (onEnd) onEnd(); else void setLibraryDoneAction(`video-${id}`, m ? decodeURIComponent(m[1]) : null, true); }, [state, id, back]);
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

  // What the viewer asked for wins over what the player is doing yet: a tap while the video is still getting going never pauses it.
  const want = useRef<boolean>(!!autoplay);
  const toggle = () => {
    const p = pl.current; reveal();
    if (!ready || typeof p?.playVideo !== "function") { want.current = true; setState(3); return; }
    if (state === 1) { want.current = false; p.pauseVideo(); } else { want.current = true; p.playVideo(); if (state !== 3) setState(3); }
  };
  const seekBy = (d: number) => { setTimeout(() => applyCc(), 300); const p = pl.current; if (!p) return; const t = Math.max(0, Math.min(dur || 1e9, p.getCurrentTime() + d)); p.seekTo(t, true); setCur(t); reveal(); };
  const doPrev = () => { if (cur > 3 || !prev) { pl.current?.seekTo(0, true); setCur(0); reveal(); } else go(prev); };
  const toggleCc = () => { setCc(!cc); applyCc(); setTimeout(() => applyCc(), 600); reveal(); };
  const pickRate = (n: number) => { try { pl.current?.setPlaybackRate(RATES[n]); } catch { /* ignore */ } setRate(n); setSpeedOpen(false); reveal(); };
  const openFull = () => { setRot(window.innerHeight > window.innerWidth); setFull(true); reveal(); };
  const closeFull = () => { setFull(false); setRot(false); reveal(); };

  // Touch on the picture, anywhere that is not a button or the slider: one tap shows or hides the controls,
  // a double tap on the left or right side jumps 10 seconds, and holding plays at 2x until you let go.
  // Drag the video down to close it and go back to where you came from.
  const sw0 = useRef<{ x: number; y: number; t: number } | null>(null);
  const [sw, setSw] = useState(0); const [swDrag, setSwDrag] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  // Dragging down moves the whole page, not just the player, so you can see where you were underneath.
  useEffect(() => {
    const el = (rootRef.current?.closest("[data-swipe-page]") as HTMLElement | null) ?? rootRef.current; if (!el) return;
    el.style.transform = sw ? `translateY(${sw}px)` : ""; el.style.opacity = sw ? String(Math.max(0.35, 1 - sw / 600)) : "";
    el.style.transition = swDrag ? "none" : "transform .16s ease-out, opacity .16s";
    return () => { if (!sw) return; };
  }, [sw, swDrag]);
  useEffect(() => () => { const el = rootRef.current?.closest("[data-swipe-page]") as HTMLElement | null; if (el) { el.style.transform = ""; el.style.opacity = ""; } }, []);
  const canSwipe = back !== undefined && !full;
  const leave = useCallback(() => { if (back) router.push(back); else router.back(); }, [back, router]);
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s0 = sw0.current; if (!s0 || !canSwipe) return;
    const dy = e.clientY - s0.y, dx = Math.abs(e.clientX - s0.x);
    if (Math.abs(dy) > 12 || dx > 12) clearTimeout(tap.current.lp);
    if (dy > 12 && dy > dx * 1.2) { setSwDrag(true); setSw(dy); }
  };
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button,input")) return;
    sw0.current = { x: e.clientX, y: e.clientY, t: Date.now() };
    const k = tap.current; clearTimeout(k.lp); k.held = false;
    k.lp = setTimeout(() => { k.held = true; clearTimeout(k.timer); try { pl.current?.setPlaybackRate(2); } catch { /* ignore */ } setFast(true); }, 450);
  };
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const k = tap.current; clearTimeout(k.lp);
    const s0 = sw0.current; sw0.current = null;
    if (s0 && canSwipe) { const dy = e.clientY - s0.y, dx = Math.abs(e.clientX - s0.x); setSwDrag(false); if (dy > 110 && dy > dx * 1.5) { setSw(window.innerHeight); setTimeout(leave, 160); return; } if (dy > 12) { setSw(0); return; } setSw(0); }
    if (k.held) { k.held = false; setFast(false); try { pl.current?.setPlaybackRate(RATES[rate]); } catch { /* ignore */ } return; }
    if ((e.target as HTMLElement).closest("button,input")) return;
    const r = e.currentTarget.getBoundingClientRect();
    const f = rot ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width;
    const side = f < 0.35 ? -1 : f > 0.65 ? 1 : 0;
    const now = Date.now();
    if (side !== 0 && now - k.t < (k.seeking ? 600 : 300) && side === k.side) {
      clearTimeout(k.timer); k.t = now; k.seeking = true;
      k.n = k.seeking && fx && fx.side === side ? fx.n + 1 : 1;
      seekBy(side * 10); setShow(false); clearTimeout(hideT.current);
      setFx({ side, n: k.n }); clearTimeout(k.fxT); k.fxT = setTimeout(() => { setFx(null); k.seeking = false; }, 700);
      return;
    }
    k.t = now; k.side = side; k.seeking = false;
    clearTimeout(k.timer);
    const flip = () => { clearTimeout(hideT.current); setShow((v) => { const n = !v; if (n && playingRef.current) hideT.current = setTimeout(() => setShow(false), 2500); return n; }); };
    if (side === 0) flip(); else k.timer = setTimeout(flip, 300);
  };
  const onCancel = () => { sw0.current = null; setSw(0); setSwDrag(false); const k = tap.current; clearTimeout(k.lp); if (k.held) { k.held = false; setFast(false); try { pl.current?.setPlaybackRate(RATES[rate]); } catch { /* ignore */ } } };

  const btn = "grid place-items-center rounded-full bg-black/55 text-white active:scale-95 transition-transform";
  const box: React.CSSProperties | undefined = full ? (rot ? { position: "fixed", zIndex: 80, top: 0, left: "100vw", width: "100dvh", height: "100vw", transform: "rotate(90deg)", transformOrigin: "top left", background: "#000" } : { position: "fixed", zIndex: 80, inset: 0, background: "#000" }) : undefined;
  const shown = show;
  const pct = dur ? Math.min(100, ((drag ?? cur) / dur) * 100) : 0;

  return (<div ref={rootRef} className="space-y-1.5">
    {full && <div className="sec-vid" />}
    <div className={full ? "" : `sec-vid relative ${flat ? "!rounded-none" : ""}`} style={box} aria-label={title}>
      <div className="absolute inset-0 [&_iframe]:!w-full [&_iframe]:!h-full [&_iframe]:!object-contain pointer-events-none"><div ref={host} /></div>
      {/* Free mode: covers the name and channel YouTube prints along the top. */}
      {mask && <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[64px] bg-black" />}
      {poster && (/* eslint-disable-next-line @next/next/no-img-element */ <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" className="absolute inset-0 z-[5] w-full h-full object-cover pointer-events-none" />)}
      {state === 3 && <div className="absolute inset-x-0 bottom-0 z-[6] pointer-events-none" aria-hidden><div className="vload h-0.5 w-full bg-black/30" /></div>}
      <div className="absolute inset-0 z-10 select-none" style={{ touchAction: canSwipe ? "none" : "manipulation", WebkitTouchCallout: "none", WebkitUserSelect: "none" }} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onCancel} onContextMenu={(e) => e.preventDefault()}>
        <div className="absolute inset-0 transition-opacity duration-200 pointer-events-none" style={{ opacity: shown ? 1 : 0, background: "linear-gradient(to bottom,rgba(0,0,0,.55),rgba(0,0,0,.15) 35%,rgba(0,0,0,.15) 60%,rgba(0,0,0,.65))" }} />
        <div className={`absolute inset-0 transition-opacity duration-200 pointer-events-none ${shown ? "[&_button]:pointer-events-auto [&_input]:pointer-events-auto" : ""}`} style={{ opacity: shown ? 1 : 0 }}>
          {/* top row */}
          <div className="absolute left-2 right-2 flex items-center justify-between" style={{ top: full && !rot ? "calc(env(safe-area-inset-top,0px) + 14px)" : "8px", left: full && rot ? "calc(env(safe-area-inset-top,0px) + 12px)" : undefined }}>
            {full ? <button type="button" aria-label="Exit full screen" onClick={closeFull} className={`${btn} w-9 h-9`}><Ic d={P.back} /></button>
              : back ? <button type="button" aria-label="Back" onClick={() => router.push(back)} onPointerEnter={() => router.prefetch(back)} className={`${btn} w-9 h-9`}><Ic d={P.back} /></button> : <span />}
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Playback speed" aria-haspopup="dialog" onClick={() => { setSpeedOpen(true); clearTimeout(hideT.current); }} className={`${btn} h-9 min-w-9 px-2 text-xs font-black`}>{RATES[rate]}x</button>
              <button type="button" aria-label="Captions" aria-pressed={cc} onClick={toggleCc} className={`${btn} w-9 h-9`} style={cc ? { background: "#fff", color: "#000" } : undefined}><Ic d={P.cc} s={18} /></button>
              {full && <button type="button" aria-label="Rotate" onClick={() => { setRot((r) => !r); reveal(); }} className={`${btn} w-9 h-9`}><Ic d={P.rot} /></button>}
            </div>
          </div>
          {/* centre row */}
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-center gap-8" >
            {nav && <button type="button" aria-label="Previous video" onClick={doPrev} className={`${btn} w-11 h-11`}><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M6 5h2.5v14H6zM20 5v14L9.5 12z" /></svg></button>}
            <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={toggle} className={`${btn} w-16 h-16`}>{playing ? <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg> : <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M7 4v16l13-8z" /></svg>}</button>
            {nav && <button type="button" aria-label="Next video" disabled={!next} onClick={() => next && go(next)} className={`${btn} w-11 h-11 disabled:opacity-35`}><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M15.5 5H18v14h-2.5zM4 5v14l10.5-7z" /></svg></button>}
          </div>
          {/* bottom row */}
          <div className="absolute left-3 right-2 bottom-1.5 flex items-center gap-2 text-white" style={{ bottom: full && !rot ? "calc(env(safe-area-inset-bottom,0px) + 6px)" : undefined }}>
            <span className="text-xs font-bold tabular-nums w-[5.2rem] shrink-0">{tm(drag ?? cur)} / {tm(dur)}</span>
            <input type="range" min={0} max={Math.max(1, Math.floor(dur))} step={1} value={Math.floor(drag ?? cur)} aria-label="Seek" className="vf-seek flex-1 min-w-0" style={{ ["--p" as string]: `${pct}%` }}
              onChange={(e) => { setDrag(Number(e.target.value)); clearTimeout(hideT.current); }}
              onPointerUp={() => { if (drag !== null) { pl.current?.seekTo(drag, true); setCur(drag); setDrag(null); reveal(); } }}
              onTouchEnd={() => { if (drag !== null) { pl.current?.seekTo(drag, true); setCur(drag); setDrag(null); reveal(); } }} />
            <button type="button" aria-label={full ? "Exit full screen" : "Full screen"} onClick={full ? closeFull : openFull} className={`${btn} w-9 h-9 shrink-0`}><Ic d={full ? P.exit : P.full} /></button>
          </div>
        </div>
        {speedOpen && <>
          <button type="button" aria-label="Close speed menu" onClick={() => setSpeedOpen(false)} className="absolute inset-0 z-20 bg-black/50 pointer-events-auto" />
          <div role="dialog" aria-label="Playback speed" className="absolute inset-x-0 bottom-0 z-30 rounded-t-2xl bg-paper text-ink pointer-events-auto" style={{ paddingBottom: "calc(env(safe-area-inset-bottom,0px) + 8px)" }}>
            <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-line" />
            <p className="px-4 pt-2 pb-1 text-xs font-black text-muted">Playback speed</p>
            <div className="grid grid-cols-4 gap-2 p-3 pt-1">{RATES.map((r, n) => <button key={r} type="button" onClick={() => pickRate(n)} className="rounded-xl border-2 py-2 text-sm font-black" style={n === rate ? { borderColor: "var(--color-info)", color: "var(--color-info)" } : { borderColor: "var(--color-line)" }}>{r === 1 ? "1x" : `${r}x`}</button>)}</div>
          </div></>}
        {fx && <div className="absolute inset-y-0 w-1/3 grid place-items-center pointer-events-none" style={{ [fx.side < 0 ? "left" : "right"]: 0 }}><span className="rounded-full bg-black/60 text-white text-sm font-black px-4 py-2">{fx.side < 0 ? "-" : "+"}{fx.n * 10}s</span></div>}
        {fast && <div className="absolute top-3 inset-x-0 flex justify-center pointer-events-none"><span className="rounded-full bg-black/60 text-white text-xs font-black px-3 py-1.5">2x</span></div>}
      </div>
    </div>
  </div>);
}

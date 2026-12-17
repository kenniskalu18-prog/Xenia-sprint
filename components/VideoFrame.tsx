"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";

const I = { full: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5", exit: "M6 6l12 12M18 6 6 18", rot: "M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5" };
const Ic = ({ d }: { d: string }) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;

// YouTube embed that never leaves the app. Full screen is drawn by the app itself (no browser "exit full screen"
// banner), turned to landscape when the phone is upright, with small buttons at the left edge so the video's own
// captions and settings buttons stay free.
export function VideoFrame({ id, title, autoplay, flat, back }: { id: string; title: string; autoplay?: boolean; flat?: boolean; back?: string }) {
  const router = useRouter();
  const [full, setFull] = useState(false);
  const [rot, setRot] = useState(false);
  const [dim, setDim] = useState(false);
  const [mounted, setMounted] = useState(false);
  const hideT = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!full) return;
    const o = document.body.style.overflow; document.body.style.overflow = "hidden";
    const f = () => { if (window.innerWidth > window.innerHeight) setRot(false); };
    window.addEventListener("resize", f); window.addEventListener("orientationchange", f);
    const t = setTimeout(() => setDim(true), 2500);
    return () => { document.body.style.overflow = o; window.removeEventListener("resize", f); window.removeEventListener("orientationchange", f); clearTimeout(t); };
  }, [full]);
  const reveal = () => { setDim(false); clearTimeout(hideT.current); hideT.current = setTimeout(() => setDim(true), 2500); };
  const open = () => { setDim(false); setRot(window.innerHeight > window.innerWidth); setFull(true); };
  const close = () => { setFull(false); setRot(false); };
  const src = `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1&fs=0${autoplay ? "&autoplay=1" : ""}`;
  const frame = <iframe src={src} title={title} allow="accelerometer; autoplay; encrypted-media; picture-in-picture" style={{ width: "100%", height: "100%", border: 0 }} />;
  const btn = "grid place-items-center w-10 h-10 rounded-full bg-black/70 text-white active:scale-95 transition-opacity";
  const box = rot ? { top: 0, left: "100vw", width: "100dvh", height: "100vw", transform: "rotate(90deg)", transformOrigin: "top left" } : { inset: 0 };
  const ov = (<div className="fixed z-[80] bg-black" style={box}>{frame}
    <div className="absolute left-0 top-0 bottom-0 w-14 z-10" onClick={reveal} onTouchStart={reveal} />
    <div className="absolute left-2 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-2 transition-opacity duration-200" style={{ opacity: dim ? 0 : 1, pointerEvents: dim ? "none" : "auto" }} onTouchStart={() => { clearTimeout(hideT.current); hideT.current = setTimeout(() => setDim(true), 2500); }}>
      <button type="button" onClick={() => setRot((r) => !r)} aria-label="Rotate" className={btn}><Ic d={I.rot} /></button>
      <button type="button" onClick={close} aria-label="Exit full screen" className={btn}><Ic d={I.exit} /></button>
    </div></div>);
  return (<div className="space-y-1.5">
    {full ? <div className="sec-vid" /> : <div className={`sec-vid relative ${flat ? "!rounded-none" : ""}`}>{frame}
      {back && <button type="button" onClick={() => router.push(back)} onPointerEnter={() => router.prefetch(back)} aria-label="Back" className="absolute left-2 top-2 grid place-items-center w-9 h-9 rounded-full bg-black/45 text-white active:scale-95"><Ic d="M15 5l-7 7 7 7" /></button>}
      <button type="button" onClick={open} aria-label="Full screen in landscape" className="absolute right-2 top-2 grid place-items-center w-9 h-9 rounded-full bg-black/60 text-white active:scale-95"><Ic d={I.full} /></button></div>}
    {mounted && full && createPortal(ov, document.body)}
  </div>);
}

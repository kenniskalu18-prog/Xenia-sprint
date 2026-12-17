"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { lockLandscape, unlockOrientation } from "@/lib/landscape";

const P = { full: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5", exit: "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5", rot: "M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5" };
const Ic = ({ d }: { d: string }) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;

// YouTube embed that stays inside the app, with full screen and landscape.
export function VideoFrame({ id, title, autoplay, children }: { id: string; title: string; autoplay?: boolean; children?: never }) {
  const [full, setFull] = useState(false);
  const [rot, setRot] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!full) return;
    const o = document.body.style.overflow; document.body.style.overflow = "hidden";
    const f = () => { if (window.innerWidth > window.innerHeight) setRot(false); };
    window.addEventListener("resize", f);
    return () => { document.body.style.overflow = o; window.removeEventListener("resize", f); };
  }, [full]);
  async function open() { setFull(true); const ok = await lockLandscape(); setRot(!ok && window.innerHeight > window.innerWidth); }
  function close() { setFull(false); setRot(false); unlockOrientation(); }
  const src = `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1${autoplay ? "&autoplay=1" : ""}`;
  const frame = <iframe src={src} title={title} allow="accelerometer; autoplay; encrypted-media; picture-in-picture" style={{ width: "100%", height: "100%", border: 0 }} />;
  const btn = "grid place-items-center w-10 h-10 rounded-full bg-black/70 text-white active:scale-95";
  if (!full) return (<div className="sec-vid">{frame}<button type="button" onClick={open} aria-label="Full screen and landscape" className={`${btn} absolute top-2 right-2 z-10`}><Ic d={P.full} /></button></div>);
  const box = rot ? { top: 0, left: "100vw", width: "100dvh", height: "100vw", transform: "rotate(90deg)", transformOrigin: "top left" } : { inset: 0 };
  const ov = (<div className="fixed z-[80] bg-black" style={box}>{frame}
    <div className="absolute top-2 right-2 z-10 flex gap-2">
      <button type="button" onClick={() => setRot((r) => !r)} aria-label="Rotate" className={btn}><Ic d={P.rot} /></button>
      <button type="button" onClick={close} aria-label="Exit full screen" className={btn}><Ic d={P.exit} /></button>
    </div></div>);
  return (<><div className="sec-vid" />{mounted && createPortal(ov, document.body)}</>);
}

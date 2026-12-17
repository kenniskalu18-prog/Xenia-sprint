"use client";
import { useEffect, useRef, useState } from "react";
import { lockLandscape, unlockOrientation } from "@/lib/landscape";

// YouTube embed that stays inside the app. Full screen uses the phone's own full screen (so the video's own
// captions and settings buttons stay free), and turns the screen to landscape while it is open.
export function VideoFrame({ id, title, autoplay }: { id: string; title: string; autoplay?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [can, setCan] = useState(false);
  const [on, setOn] = useState(false);
  useEffect(() => {
    setCan(!!document.documentElement.requestFullscreen);
    const f = () => { const is = document.fullscreenElement === box.current; setOn(is); if (!is) unlockOrientation(); };
    document.addEventListener("fullscreenchange", f);
    return () => { document.removeEventListener("fullscreenchange", f); unlockOrientation(); };
  }, []);
  async function toggle() {
    if (document.fullscreenElement) { await document.exitFullscreen().catch(() => {}); return; }
    try { await box.current?.requestFullscreen(); await lockLandscape(); } catch { /* the video's own button still works */ }
  }
  const src = `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1${autoplay ? "&autoplay=1" : ""}`;
  return (<div className="space-y-1.5">
    <div ref={box} className="sec-vid"><iframe src={src} title={title} allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen style={{ width: "100%", height: "100%", border: 0 }} /></div>
    {can && <div className="flex"><button type="button" onClick={toggle} aria-label={on ? "Exit full screen" : "Full screen in landscape"} className="h-9 w-9 rounded-full border-2 border-line bg-white flex items-center justify-center active:scale-95"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg></button></div>}
  </div>);
}

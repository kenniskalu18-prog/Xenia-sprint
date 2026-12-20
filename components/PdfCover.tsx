"use client";
import { useEffect, useRef, useState } from "react";
import { openPdf } from "@/lib/pdf";
import { findPages } from "@/components/PdfReader";

// Draws page 1 of a class file as its cover. Saved on the device so it loads once. Falls back to the given placeholder.
const queue: (() => Promise<void>)[] = []; let running = 0;
function enqueue(job: () => Promise<void>) { queue.push(job); pump(); }
function pump() { while (running < 4 && queue.length) { const j = queue.shift()!; running++; j().finally(() => { running--; pump(); }); } }

export function PdfCover({ id, fallback }: { id: string; fallback: React.ReactNode }) {
  const box = useRef<HTMLSpanElement>(null);
  const [src, setSrc] = useState<string | null>(() => { try { return typeof window === "undefined" ? null : localStorage.getItem(`cov:${id}`); } catch { return null; } });
  const [failed, setFailed] = useState(false);
  const [tried, setTried] = useState(false);
  useEffect(() => {
    if (src || failed || !tried || !box.current) return;
    let dead = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      enqueue(async () => {
        try {
          const doc = await openPdf(id); const p = await doc.getPage(1);
          const base = p.getViewport({ scale: 1 }); const vp = p.getViewport({ scale: 220 / base.width });
          const c = document.createElement("canvas"); c.width = vp.width; c.height = vp.height;
          await p.render({ canvas: c, canvasContext: c.getContext("2d")!, viewport: vp }).promise;
          const url = c.toDataURL("image/jpeg", 0.72); doc.destroy();
          try { localStorage.setItem(`cov:${id}`, url); } catch {}
          if (!dead) setSrc(url);
        } catch { if (!dead) setFailed(true); }
      });
    }, { rootMargin: "900px" });
    io.observe(box.current);
    return () => { dead = true; io.disconnect(); };
  }, [id, src, failed, tried]);
  const probe = !src && !tried && !failed;
  return (<span ref={box} className="contents">{probe /* eslint-disable-next-line @next/next/no-img-element */ && <img src={`/api/thumb/${id}`} alt="" onLoad={(e) => { const i = e.currentTarget; if (i.naturalWidth > 20) { setSrc(`/api/thumb/${id}`); try { localStorage.setItem(`cov:${id}`, `/api/thumb/${id}`); } catch {} } else setTried(true); }} onError={() => setTried(true)} style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }} />}{src /* eslint-disable-next-line @next/next/no-img-element */ ? <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} /> : fallback}</span>);
}

/** A real page from inside a book, picked by the topic's words (never the book's cover). Drawn once, kept on the device. */
export function ExtractCover({ id, words, fallback }: { id: string; words: string[]; fallback: React.ReactNode }) {
  const key = `xc2:${id}:${words.join(",")}`;
  const box = useRef<HTMLSpanElement>(null);
  const [src, setSrc] = useState<string | null>(() => { try { return typeof window === "undefined" ? null : localStorage.getItem(key); } catch { return null; } });
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (src || failed || !box.current) return;
    let dead = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      enqueue(async () => {
        try {
          const doc = await openPdf(id);
          const pages = await Promise.race([findPages(doc, words, () => {}), new Promise<null>((r) => setTimeout(() => r(null), 25000))]);
          if (!pages?.length) { doc.destroy(); if (!dead) setFailed(true); return; }
          const p = await doc.getPage(pages[Math.min(1, pages.length - 1)]);
          const base = p.getViewport({ scale: 1 }); const vp = p.getViewport({ scale: 300 / base.width });
          const c = document.createElement("canvas"); c.width = vp.width; c.height = vp.height;
          await p.render({ canvas: c, canvasContext: c.getContext("2d")!, viewport: vp }).promise;
          const url = c.toDataURL("image/jpeg", 0.7); doc.destroy();
          try { localStorage.setItem(key, url); } catch { /* full */ }
          if (!dead) setSrc(url);
        } catch { if (!dead) setFailed(true); }
      });
    }, { rootMargin: "700px" });
    io.observe(box.current);
    return () => { dead = true; io.disconnect(); };
  }, [id, key, src, failed, words]);
  return (<span ref={box} className="contents">{src /* eslint-disable-next-line @next/next/no-img-element */ ? <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", background: "#fff" }} /> : fallback}</span>);
}

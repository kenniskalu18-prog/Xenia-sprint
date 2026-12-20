"use client";
import { useEffect } from "react";
/** Paints the area behind the phone's status bar (time, wifi, battery) in the page colour, and restores it on leave. */
export function StatusTint({ color }: { color: string }) {
  useEffect(() => {
    const html = document.documentElement, body = document.body;
    const prev = { h: html.style.background, b: body.style.background };
    html.style.background = color; body.style.background = color;
    let meta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null; const old = meta?.content ?? null;
    if (!meta) { meta = document.createElement("meta"); meta.name = "theme-color"; document.head.appendChild(meta); }
    meta.content = color;
    return () => { html.style.background = prev.h; body.style.background = prev.b; if (meta) { if (old !== null) meta.content = old; else meta.remove(); } };
  }, [color]);
  return null;
}

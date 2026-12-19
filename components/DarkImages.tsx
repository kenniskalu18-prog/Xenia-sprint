"use client";
import { useEffect } from "react";

/** In the dark and black themes, drawings on a white page (map pictures, module covers) get a dark version, so they do not
 *  glare. Photos and anything with a dark edge are left as they are. Decided by sampling the picture's border. */
const SKIP = /\/mascot\/|\/brand|avatar|badge|emblem|\/storage\/v1\/object\/public\/avatars/i;
function isLight(img: HTMLImageElement): boolean | null {
  try {
    const c = document.createElement("canvas"); const n = 24; c.width = n; c.height = n;
    const x = c.getContext("2d", { willReadFrequently: true }); if (!x) return null;
    x.drawImage(img, 0, 0, n, n); const d = x.getImageData(0, 0, n, n).data;
    let light = 0, tot = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (i > 1 && i < n - 2 && j > 1 && j < n - 2) continue;
      const k = (j * n + i) * 4; const r = d[k], g = d[k + 1], b = d[k + 2], a = d[k + 3];
      if (a < 40) continue; tot++;
      if (r > 225 && g > 225 && b > 215) light++;
    }
    return tot > 20 && light / tot > 0.35;
  } catch { return null; }
}
function judge(img: HTMLImageElement) {
  if (!img.complete || img.naturalWidth < 40 || SKIP.test(img.currentSrc || img.src) || img.closest(".pdf-pg, .avatar, .mascot, [data-keep]")) return;
  if (img.clientWidth > 0 && img.clientWidth <= 72 && !img.closest(".node-pic")) { img.classList.remove("inv-dark"); return; }   // logos and small pictures never change
  const dark = document.documentElement.dataset.theme;
  if (dark !== "dark" && dark !== "black") { img.classList.remove("inv-dark"); return; }
  const l = isLight(img); if (l === null) return;
  img.classList.toggle("inv-dark", l);
}
export function DarkImages() {
  useEffect(() => {
    const all = () => document.querySelectorAll("img").forEach((i) => judge(i as HTMLImageElement));
    let t: ReturnType<typeof setTimeout> | undefined;
    const soon = () => { if (t) clearTimeout(t); t = setTimeout(all, 150); };
    const onLoad = (e: Event) => { if (e.target instanceof HTMLImageElement) judge(e.target); };
    document.addEventListener("load", onLoad, true);
    const mo = new MutationObserver(soon); mo.observe(document.body, { childList: true, subtree: true });
    const th = new MutationObserver(all); th.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    all();
    return () => { document.removeEventListener("load", onLoad, true); mo.disconnect(); th.disconnect(); if (t) clearTimeout(t); };
  }, []);
  return null;
}

"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * A fixed bar exactly as tall as the phone's top area (clock, battery, notch).
 * It is 0 tall on desktop. Its colour is set in globals.css so it always equals the colour at the
 * very top of the current screen (the header when the screen has one, the page colour when not),
 * which makes the phone's top bar and the app look like one piece. This component also copies
 * that colour into the browser's theme-color so the phone's own bar agrees.
 */
export function SafeStrip() {
  const path = usePathname();
  useEffect(() => {
    const sync = () => {
      const el = document.querySelector<HTMLElement>(".safe-strip");
      if (!el) return;
      const c = getComputedStyle(el).backgroundColor;
      let m = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]:not([media])');
      if (!m) { m = document.createElement("meta"); m.name = "theme-color"; document.head.appendChild(m); }
      m.content = c;
    };
    const t = setTimeout(sync, 60);
    const o = new MutationObserver(sync);
    o.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-top"] });
    return () => { clearTimeout(t); o.disconnect(); };
  }, [path]);
  return (<>
    <div aria-hidden="true" className="safe-strip fixed inset-x-0 top-0 z-[60] pointer-events-none" style={{ height: "env(safe-area-inset-top, 0px)" }} />
    <div aria-hidden="true" className="safe-bottom fixed inset-x-0 bottom-0 z-[19] pointer-events-none" style={{ height: "env(safe-area-inset-bottom, 0px)" }} />
  </>);
}

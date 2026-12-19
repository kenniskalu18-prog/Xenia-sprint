"use client";
import { useEffect } from "react";

/** Brings the current lesson into view, then pulls the unit title up under the banner so there is no big empty gap. */
export function ScrollToNode({ id }: { id: string }) {
  useEffect(() => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ block: "center", behavior: "instant" as ScrollBehavior });
    const banner = document.querySelector(".unit-banner") as HTMLElement | null;
    if (!banner) return;
    const top = el.getBoundingClientRect().top;
    const divs = Array.from(document.querySelectorAll<HTMLElement>(".sec-div")).filter((d) => d.getBoundingClientRect().top <= top + 4);
    const sd = divs[divs.length - 1]; if (!sd) return;
    const want = banner.getBoundingClientRect().bottom + 14;
    const slack = sd.getBoundingClientRect().top - want;
    const room = window.innerHeight - 110 - (el.getBoundingClientRect().bottom);   // keep the node on screen above the bottom bar
    if (slack > 0) window.scrollBy({ top: Math.min(slack, Math.max(0, room + 170)), behavior: "instant" as ScrollBehavior });
  }, [id]);
  return null;
}

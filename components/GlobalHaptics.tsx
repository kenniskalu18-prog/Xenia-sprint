"use client";
import { useEffect } from "react";
import { haptic } from "@/lib/prefs";

const SEL = ".botbar a, .btn, .node-pop-go, .mod-fab, .node, .clin-node, .set-row, .lib-tabs button, .lib-chip, .seg a, .seg button, .tap-h";
/** A light tick on the main tappable things (tabs, buttons, lesson circles). */
export function GlobalHaptics() {
  useEffect(() => {
    const on = (e: Event) => { const t = e.target as Element | null; if (t?.closest?.(SEL)) haptic(8); };
    document.addEventListener("pointerdown", on, { passive: true });
    return () => document.removeEventListener("pointerdown", on);
  }, []);
  return null;
}

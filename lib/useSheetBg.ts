"use client";
import { useEffect } from "react";

/** While the green or red answer sheet is showing, paint the page behind it the same colour, so nothing white shows under the home indicator. */
export function useSheetBg(state: "ok" | "bad" | null) {
  useEffect(() => {
    if (!state) return;
    const el = document.documentElement, b = document.body;
    const prev = [el.style.background, b.style.background];
    const c = state === "ok" ? "var(--color-ok-soft)" : "var(--color-bad-soft)";
    el.style.background = c; b.style.background = c;
    return () => { el.style.background = prev[0]; b.style.background = prev[1]; };
  }, [state]);
}

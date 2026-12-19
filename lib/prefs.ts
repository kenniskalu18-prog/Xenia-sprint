"use client";
/** Device preferences saved in localStorage. Anything not switched off is on. */
export type PrefKey = "xs-sfx" | "xs-haptic" | "xs-anim" | "xs-cheer" | "xs-music" | "xs-snow" | "xs-events";
export const prefOn = (k: PrefKey) => { try { return localStorage.getItem(k) !== "off"; } catch { return true; } };
export const setPref = (k: PrefKey, v: boolean) => { try { localStorage.setItem(k, v ? "on" : "off"); } catch { /* ignore */ } if (k === "xs-anim" && typeof document !== "undefined") applyAnim(); };
export const applyAnim = () => { if (typeof document === "undefined") return; if (prefOn("xs-anim")) delete document.documentElement.dataset.noanim; else document.documentElement.dataset.noanim = "1"; };
/** Haptic tick. Android uses the Vibration API; iPhone (which has none) uses the hidden-switch trick, which only fires inside a tap. */
function iosTick() {
  try {
    const l = document.createElement("label"); l.setAttribute("aria-hidden", "true"); l.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none";
    const i = document.createElement("input"); i.type = "checkbox"; i.setAttribute("switch", ""); l.appendChild(i); document.body.appendChild(l); l.click(); setTimeout(() => l.remove(), 60);
  } catch { /* ignore */ }
}
export const haptic = (ms: number | number[] = 12) => {
  if (!prefOn("xs-haptic")) return;
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") { navigator.vibrate(ms); return; }
    if (Array.isArray(ms)) { let t = 0; ms.forEach((d, k) => { if (k % 2 === 0) setTimeout(iosTick, t); t += d; }); } else iosTick();
  } catch { /* ignore */ }
};

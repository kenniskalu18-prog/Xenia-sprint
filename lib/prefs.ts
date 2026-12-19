"use client";
/** Device preferences saved in localStorage. Anything not switched off is on. */
export type PrefKey = "xs-sfx" | "xs-haptic" | "xs-anim" | "xs-cheer" | "xs-music" | "xs-snow" | "xs-events";
export const prefOn = (k: PrefKey) => { try { return localStorage.getItem(k) !== "off"; } catch { return true; } };
export const setPref = (k: PrefKey, v: boolean) => { try { localStorage.setItem(k, v ? "on" : "off"); } catch { /* ignore */ } if (k === "xs-anim" && typeof document !== "undefined") applyAnim(); };
export const applyAnim = () => { if (typeof document === "undefined") return; if (prefOn("xs-anim")) delete document.documentElement.dataset.noanim; else document.documentElement.dataset.noanim = "1"; };
/** Short vibration on phones that support it. */
export const haptic = (ms: number | number[] = 12) => { if (!prefOn("xs-haptic")) return; try { navigator.vibrate?.(ms); } catch { /* ignore */ } };

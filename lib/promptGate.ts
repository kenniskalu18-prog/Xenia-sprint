"use client";
import { useSyncExternalStore } from "react";

// The tour comes first. The reminder prompt waits for it, and the install prompt waits for both, so nothing covers anything else.
const g = { tour: false, push: false }; const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
export const gate = {
  set(k: "tour" | "push", v: boolean) { if (g[k] === v) return; g[k] = v; snap = { ...g }; emit(); },
  get: () => g,
};
let snap = { ...g };
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
/** { tour, push }: true while the app tour or the reminder prompt is on screen (or about to be). */
export function useGate() { return useSyncExternalStore(sub, () => snap, () => snap); }

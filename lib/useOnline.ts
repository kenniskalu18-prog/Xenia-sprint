"use client";
import { useSyncExternalStore } from "react";

const sub = (cb: () => void) => { window.addEventListener("online", cb); window.addEventListener("offline", cb); return () => { window.removeEventListener("online", cb); window.removeEventListener("offline", cb); }; };
/** True while the device has a connection. Treated as online on the server so pages render the same way first. */
export function useOnline(): boolean { return useSyncExternalStore(sub, () => navigator.onLine, () => true); }

"use client";
import { useEffect } from "react";
export default function RegisterSW() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
    // Signed-out screens: drop the pages saved for the last learner on this device.
    if (/^\/(login|signup)(\/|$)/.test(location.pathname)) void navigator.serviceWorker.ready.then((r) => r.active?.postMessage("clear-pages"));
  }, []);
  return null;
}

"use client";
import { useEffect } from "react";

/** Any time the app is opened or comes back to the front, unfinished diamond purchases are checked again, so a paid one is never stuck. */
export function PayRecheck() {
  useEffect(() => {
    const go = () => { if (document.visibilityState !== "visible") return;
      fetch("/api/pay/recheck", { method: "POST" }).then((r) => r.json()).then((j: { credited?: number }) => { if (j?.credited) window.dispatchEvent(new Event("xs-wallet")); }).catch(() => {}); };
    go(); document.addEventListener("visibilitychange", go);
    return () => document.removeEventListener("visibilitychange", go);
  }, []);
  return null;
}

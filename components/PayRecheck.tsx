"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Any time the app is opened or comes back to the front, unfinished diamond purchases are checked again, so a paid one is never stuck. */
export function PayRecheck() {
  const router = useRouter();
  useEffect(() => {
    const go = () => { if (document.visibilityState !== "visible") return;
      fetch("/api/pay/recheck", { method: "POST" }).then((r) => r.json()).then((j: { credited?: number }) => { if (j?.credited) { window.dispatchEvent(new Event("xs-wallet")); router.refresh(); } }).catch(() => {}); };
    go(); document.addEventListener("visibilitychange", go);
    const every = setInterval(go, 60_000);
    return () => { clearInterval(every); document.removeEventListener("visibilitychange", go); };
  }, [router]);
  return null;
}

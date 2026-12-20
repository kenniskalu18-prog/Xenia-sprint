"use client";
import { useEffect } from "react";
import { markNotificationsReadAction } from "@/app/(app)/actions";
/** Marks everything read shortly after you open the page, and again when you leave it, so the red badge never lingers. */
export function MarkRead() {
  useEffect(() => {
    let done = false;
    const run = () => { if (done) return; done = true; void markNotificationsReadAction().then(() => window.dispatchEvent(new CustomEvent("xs-notif-count", { detail: 0 }))); };
    const t = setTimeout(run, 1200);
    return () => { clearTimeout(t); run(); };
  }, []);
  return null;
}

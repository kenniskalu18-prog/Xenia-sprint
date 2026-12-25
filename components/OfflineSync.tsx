"use client";
import { useEffect } from "react";
import { getMeta, startSync } from "@/lib/offline";

/** Keeps the offline copy fresh, but only for someone who has tapped Download on the Offline page: downloading every lesson for every visitor overloaded the database. The download runs in one app-wide job, so leaving a page does not stop it, and a download that was cut short resumes the next time the app opens. */
export default function OfflineSync() {
  // While online, refresh the saved offline screen so it never runs an old version of the app.
  useEffect(() => {
    const t = setTimeout(() => { try { if (navigator.onLine) void navigator.serviceWorker?.ready.then((r) => r.active?.postMessage("refresh")); } catch { /* ignore */ } }, 8000);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    const t = setTimeout(async () => {
      try {
        if (!navigator.onLine || localStorage.getItem("xs-offline-auto") !== "on") return;
        const have = await getMeta();
        const pending = localStorage.getItem("xs-offline-pending") === "1";
        const c = (navigator as unknown as { connection?: { saveData?: boolean; type?: string } }).connection;
        if (!pending && (c?.saveData || c?.type === "cellular") && have) return;
        const chk = Number(localStorage.getItem("xs-offline-chk") ?? 0);
        if (have && !pending && Date.now() - chk < 3 * 3600 * 1000) return;
        void startSync();
      } catch { /* ignore */ }
    }, 4000);
    return () => clearTimeout(t);
  }, []);
  return null;
}

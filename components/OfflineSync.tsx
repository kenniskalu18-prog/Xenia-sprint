"use client";
import { useEffect } from "react";
import { getMeta, syncOffline } from "@/lib/offline";

/** Keeps the offline copy fresh: downloads on first visit and refreshes once a day while the learner is online on Wi-Fi or unmetered data. */
export default function OfflineSync() {
  useEffect(() => {
    const t = setTimeout(async () => {
      try {
        const have = await getMeta();
        if (!navigator.onLine || localStorage.getItem("xs-offline-auto") === "off") return;
        const c = (navigator as unknown as { connection?: { saveData?: boolean; type?: string } }).connection;
        if (c?.saveData || c?.type === "cellular") { if (have) return; }
        const at = Number(localStorage.getItem("xs-offline-at") ?? 0);
        if (have && Date.now() - at < 24 * 3600 * 1000) return;
        syncOffline().catch(() => {});
      } catch { /* ignore */ }
    }, 8000);
    return () => clearTimeout(t);
  }, []);
  return null;
}

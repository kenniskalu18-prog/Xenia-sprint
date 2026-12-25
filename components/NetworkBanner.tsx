"use client";
import { useEffect, useState } from "react";

/** Shows a slim "No internet connection" bar while the phone is offline, and stays out of the way otherwise. The learner stays on the page they are on. */
export default function NetworkBanner() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener("online", sync); window.addEventListener("offline", sync);
    return () => { window.removeEventListener("online", sync); window.removeEventListener("offline", sync); };
  }, []);
  if (online) return null;
  return (
    <div role="status" aria-live="polite" className="fixed inset-x-0 top-0 z-[90] flex justify-center px-3 pointer-events-none" style={{ paddingTop: "calc(env(safe-area-inset-top) + 8px)" }}>
      <div className="flex items-center gap-2 rounded-full border border-line bg-snow text-ink px-4 py-2 text-sm font-black shadow-lg">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M2 8.8a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0" /><path d="M3 3l18 18" /></svg>
        No internet connection
      </div>
    </div>
  );
}

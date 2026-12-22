"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { pendingNotes } from "@/lib/offlineNotes";
import { useOnline } from "@/lib/useOnline";

/** A slim bar with the mascot while the device is offline. The app stays open; only things that need the internet are switched off. */
export function OfflineBanner() {
  const online = useOnline();
  const [waiting, setWaiting] = useState(0);
  useEffect(() => { if (online) return; const f = () => { void pendingNotes().then(setWaiting); }; f(); const t = setInterval(f, 3000); return () => clearInterval(t); }, [online]);
  useEffect(() => { document.documentElement.toggleAttribute("data-offline", !online); return () => document.documentElement.removeAttribute("data-offline"); }, [online]);
  if (online) return null;
  return (
    <div role="status" aria-live="polite" className="fixed left-0 right-0 z-[60] flex justify-center px-3 pointer-events-none" style={{ top: "calc(env(safe-area-inset-top) + 6px)" }}>
      <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-ink text-white pl-1 pr-4 py-1 shadow-lg" style={{ background: "#3C3C3C" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/mascot/sleep.webp" alt="" width={34} height={34} style={{ width: 34, height: 34, objectFit: "contain" }} />
        <span className="text-sm font-black leading-tight">Offline mode{waiting > 0 ? `, ${waiting} note change${waiting === 1 ? "" : "s"} will sync` : ""}</span>
        <Link href="/offline" className="text-xs font-extrabold underline opacity-90">What works</Link>
      </div>
    </div>
  );
}

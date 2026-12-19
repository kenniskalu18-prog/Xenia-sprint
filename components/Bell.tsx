"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

/** The bell with a live count. Reads again when something new arrives, when you come back to the app and every 30 seconds. */
export function Bell({ count }: { count: number }) {
  const [n, setN] = useState(count);
  useEffect(() => { setN(count); }, [count]);
  useEffect(() => {
    const sb = supabaseBrowser();
    const read = () => sb.rpc("my_unread_notifications").then((r) => { if (Array.isArray(r.data)) setN(r.data.length); });
    const onSet = (e: Event) => setN((e as CustomEvent<number>).detail);
    window.addEventListener("xs-notif-count", onSet);
    const t = setInterval(() => { if (document.visibilityState === "visible") read(); }, 30000);
    return () => { window.removeEventListener("xs-notif-count", onSet); clearInterval(t); };
  }, []);
  return (<Link href="/notifications" aria-label={n ? `${n} new notifications` : "Notifications"} className="relative inline-flex h-9 w-9 items-center justify-center rounded-full">
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10.3 20a2 2 0 0 0 3.4 0" /></svg>
    {n > 0 && <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E5484D] text-white text-[11px] font-black flex items-center justify-center">{n > 9 ? "9+" : n}</span>}
  </Link>);
}

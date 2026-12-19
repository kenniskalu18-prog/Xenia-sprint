"use client";
import { useEffect } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

/** Records one minute of use per minute while the tab is visible. */
export function UsagePing() {
  useEffect(() => {
    const sb = supabaseBrowser();
    const ping = () => { if (document.visibilityState === "visible") sb.rpc("ping_usage").then(() => {}, () => {}); };
    ping();
    const t = setInterval(ping, 60_000);
    const vis = () => ping();
    document.addEventListener("visibilitychange", vis);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", vis); };
  }, []);
  return null;
}

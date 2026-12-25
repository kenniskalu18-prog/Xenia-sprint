"use client";
import { useEffect } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

const KEY = "xs-device"; const CLAIM = "xs-device-claimed";
const label = () => {
  const ua = navigator.userAgent; const os = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "Unknown";
  const br = /Edg\//.test(ua) ? "Edge" : /CriOS|Chrome\//.test(ua) ? "Chrome" : /FxiOS|Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Browser";
  const app = window.matchMedia?.("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone ? "installed app" : "browser";
  return `${os}, ${br}, ${app}`;
};
const id = () => { try { let d = localStorage.getItem(KEY); if (!d) { d = crypto.randomUUID(); localStorage.setItem(KEY, d); } return d; } catch { return ""; } };

/** One device at a time: signing in on a new device signs the old one out. */
export function DeviceGuard({ userId }: { userId: string }) {
  useEffect(() => {
    const sb = supabaseBrowser(); const dev = id(); if (!dev) return; let dead = false; let ranAt = 0;
    const out = async () => { if (dead) return; dead = true; try { localStorage.removeItem(CLAIM); } catch { /* ignore */ } await sb.auth.signOut(); window.location.href = "/login?device=1"; };
    const run = async () => {
      if (dead || document.visibilityState !== "visible" || Date.now() - ranAt < 60_000) return; ranAt = Date.now();
      let claimed = ""; try { claimed = localStorage.getItem(CLAIM) ?? ""; } catch { /* ignore */ }
      const { data: why, error: gate } = await sb.rpc("account_gate", { p_device: dev, p_label: label() });
      if (gate?.code === "42501") { dead = true; return; }   // signed out in this tab: stop asking until the page is opened again
      if (why === "limit" || why === "suspended") { if (dead) return; dead = true; try { localStorage.removeItem(CLAIM); } catch { /* ignore */ } await sb.auth.signOut(); window.location.href = `/login?blocked=${why}`; return; }
      if (claimed !== userId) { await sb.rpc("device_claim", { p_device: dev, p_label: label() }); try { localStorage.setItem(CLAIM, userId); } catch { /* ignore */ } return; }
      const { data, error } = await sb.rpc("device_check", { p_device: dev });
      if (!error && data === false) await out();
    };
    void run();
    const t = setInterval(run, 300_000); const vis = () => { if (document.visibilityState === "visible") void run(); };
    document.addEventListener("visibilitychange", vis);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", vis); };
  }, [userId]);
  return null;
}

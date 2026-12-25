"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Avatar } from "@/components/Avatar";
import { ClassLogo } from "@/components/ClassManager";
import { sfx } from "@/lib/sfx";
import { markNotificationsReadAction } from "@/app/(app)/actions";

type U = { id: string; title: string; body: string | null; link: string | null; actor_avatar: string | null; actor_name: string | null; cohort_id: string | null };

/** Watches for new notifications: slides one in from the top with the sender's picture, updates the bell, and asks the server to send phone pushes. */
export function NotifyWatcher() {
  const seen = useRef<Set<string> | null>(null);
  const [toast, setToast] = useState<U | null>(null);
  useEffect(() => {
    const sb = supabaseBrowser(); let hide: ReturnType<typeof setTimeout> | undefined; let dead = false;
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      const r = await sb.rpc("my_unread_notifications"); if (dead || !Array.isArray(r.data)) return;
      const list = r.data as U[];
      window.dispatchEvent(new CustomEvent("xs-notif-count", { detail: list.length }));
      try { (navigator as unknown as { setAppBadge?: (n: number) => Promise<void> }).setAppBadge?.(list.length); } catch { /* not supported */ }
      if (seen.current === null) { seen.current = new Set(list.map((x) => x.id)); return; }   // first read: nothing is "new"
      const fresh = list.filter((x) => !seen.current!.has(x.id));
      list.forEach((x) => seen.current!.add(x.id));
      if (fresh.length) { const f = fresh[fresh.length - 1]; setToast(f); clearTimeout(hide); hide = setTimeout(() => setToast(null), 6000); try { navigator.vibrate?.(30); } catch { /* ignore */ } try { sfx.notify(); } catch { /* ignore */ } }
    };
    const flush = () => { if (document.visibilityState !== "visible") return; fetch("/api/push/flush", { method: "POST" }).catch(() => {}); };
    check(); flush();
    const t = setInterval(() => { void check(); flush(); }, 90_000);   // each check costs the database, so keep it slow; xs-poke-notif still checks at once
    let seenAt = Date.now();   // coming back to the app checks again, but not more than twice a minute
    const vis = () => { if (document.visibilityState === "visible" && Date.now() - seenAt > 30_000) { seenAt = Date.now(); void check(); flush(); } };
    document.addEventListener("visibilitychange", vis);
    const poke = () => { void check(); flush(); };
    window.addEventListener("xs-poke-notif", poke);
    return () => { dead = true; clearInterval(t); clearTimeout(hide); document.removeEventListener("visibilitychange", vis); window.removeEventListener("xs-poke-notif", poke); };
  }, []);
  if (!toast) return null;
  return (<Link href={toast.link ?? "/notifications"} onClick={() => { setToast(null); void markNotificationsReadAction().then(() => window.dispatchEvent(new CustomEvent("xs-notif-count", { detail: 0 }))); }} role="status" aria-live="polite"
    className="fixed left-1/2 -translate-x-1/2 z-[120] w-[min(94vw,26rem)] flex items-center gap-3 rounded-2xl border-2 border-line bg-paper px-3 py-2.5 shadow-xl notif-toast" style={{ top: "calc(env(safe-area-inset-top, 0px) + 10px)" }}>
    {toast.actor_avatar !== null || toast.actor_name ? <Avatar avatar={toast.actor_avatar} name={toast.actor_name ?? "?"} size={44} /> : <ClassLogo avatar={null} name="X" size={44} />}
    <span className="min-w-0 flex-1"><span className="block font-black leading-tight truncate">{toast.title}</span>{toast.body && <span className="block text-xs font-semibold text-muted truncate">{toast.body}</span>}</span>
  </Link>);
}

"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Mascot } from "@/components/Mascot";
import { Icon } from "@/components/Icons";

/** Evening reminder: the streak is alive but nothing has been done today. Dismissed for the rest of the day. */
export function StreakNudge() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const day = new Date().toISOString().slice(0, 10); const key = "xs-streak-nudge";
    try { if (localStorage.getItem(key) === day) return; } catch {}
    supabaseBrowser().rpc("streak_risk").then(async (r) => {
      const d = r.data as { streak: number; done_today: boolean; hour: number } | null;
      if (!d || d.streak < 1 || d.done_today || d.hour < 15) return;
      setN(d.streak);
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        try { const reg = await navigator.serviceWorker?.ready; await reg?.showNotification("Your streak ends tonight", { body: `Do one lesson to keep your ${d.streak}-day streak.`, icon: "/icons/icon-192.png", tag: "streak-" + day, data: { url: "/learn" } }); } catch {}
      }
    });
  }, []);
  if (!n) return null;
  const close = () => { try { localStorage.setItem("xs-streak-nudge", new Date().toISOString().slice(0, 10)); } catch {} setN(0); };
  return (<div role="status" className="flex items-center gap-3 rounded-3xl p-3 pr-2" style={{ background: "color-mix(in srgb, var(--color-bad) 14%, var(--color-paper))", border: "2px solid color-mix(in srgb, var(--color-bad) 40%, var(--color-line))" }}>
    <Mascot name="mito" size={64} label="" />
    <div className="min-w-0 flex-1"><div className="font-black leading-tight">Your {n}-day streak ends tonight</div><Link href="/learn" className="text-sm font-black underline" style={{ color: "var(--color-bad)" }}>Do a lesson now</Link></div>
    <button type="button" onClick={close} aria-label="Dismiss" className="grid size-9 place-items-center rounded-full text-muted"><Icon name="close" size={20} /></button>
  </div>);
}

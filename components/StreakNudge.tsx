"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Bee } from "@/components/Bee";

/** When the streak is alive but nothing has been done today and the day is running out, a drawer says so, in hours (never minutes). */
export function StreakNudge() {
  const router = useRouter();
  const [info, setInfo] = useState<{ n: number; left: number } | null>(null);
  useEffect(() => {
    supabaseBrowser().rpc("streak_risk").then(async (r) => {
      const d = r.data as { streak: number; done_today: boolean; hour: number } | null;
      if (!d || d.streak < 1 || d.done_today || d.hour < 17) return;
      const day = new Date().toISOString().slice(0, 10), key = "xs-streak-nudge";
      try { const [kd, kh] = (localStorage.getItem(key) ?? "").split(":"); if (kd === day && d.hour - Number(kh) < 3) return; } catch { /* ignore */ }
      try { localStorage.setItem(key, `${day}:${d.hour}`); } catch { /* ignore */ }
      setInfo({ n: d.streak, left: Math.max(1, 24 - d.hour) });
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        try { const reg = await navigator.serviceWorker?.ready; await reg?.showNotification("Your streak is about to break", { body: `Practise before the day ends to keep your ${d.streak}-day streak.`, icon: "/icons/icon-192.png", tag: "streak-" + day, data: { url: "/learn" } }); } catch { /* ignore */ }
      }
    });
  }, []);
  if (!info || typeof document === "undefined") return null;
  const when = info.left <= 1 ? "Less than an hour left" : `About ${info.left} hours left`;
  const close = () => setInfo(null);
  return createPortal(<div className="fixed inset-0 z-[95] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label="Streak about to break" style={{ background: "rgba(0,0,0,.55)" }} onClick={close}>
    <div onClick={(e) => e.stopPropagation()} className="mx-auto w-full max-w-2xl bg-paper rounded-t-3xl px-5 pt-5 space-y-4 text-center" style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
      <div className="grid place-items-center"><Bee pose="encourage" size={110} label="" /></div>
      <h2 className="text-2xl leading-tight">Your {info.n}-day streak is about to break</h2>
      <p className="font-semibold text-muted">{when}. Practise before the day ends to keep it going.</p>
      <button type="button" className="btn btn-theme w-full !min-h-14 !text-base" onClick={() => { close(); router.push("/learn"); }}>PRACTISE NOW</button>
      <button type="button" className="w-full min-h-12 font-black text-muted" onClick={close}>Not now</button>
    </div></div>, document.body);
}

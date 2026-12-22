"use client";
import { useEffect, useState } from "react";
import { Bee } from "@/components/Bee";
import { supabaseBrowser } from "@/lib/supabase/client";
import { gate, useGate } from "@/lib/promptGate";

const KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";
const b64 = (s: string) => { const p = "=".repeat((4 - (s.length % 4)) % 4); const r = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(r, (c) => c.charCodeAt(0)); };

/** A friendly drop-down from the top asking to turn on daily reminders. Shown once per device until answered or dismissed. */
export function PushPrompt({ userId }: { userId: string }) {
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [want, setWant] = useState(false);
  const { tour } = useGate();
  useEffect(() => {
    if (!KEY || !("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return;
    if (Notification.permission !== "default") return;
    if (localStorage.getItem("xs-push-later") && Date.now() - Number(localStorage.getItem("xs-push-later")) < 3 * 864e5) return;
    const t = setTimeout(() => setWant(true), 2500);
    return () => clearTimeout(t);
  }, []);
  // Waits until the tour has finished; the bar then drops down.
  const open = want && !tour && show !== null;
  useEffect(() => { if (want && !tour) { const t = setTimeout(() => setShow(true), 600); return () => clearTimeout(t); } }, [want, tour]);
  useEffect(() => { gate.set("push", show && !tour); return () => gate.set("push", false); }, [show, tour]);
  async function turnOn() {
    setBusy(true);
    try {
      const perm = await Notification.requestPermission();
      setShow(false);   // the bar leaves as soon as you answer
      if (perm !== "granted") return;
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(KEY) }));
      const j = sub.toJSON();
      await supabaseBrowser().from("push_subscriptions").upsert({ endpoint: sub.endpoint, user_id: userId, p256dh: j.keys?.p256dh ?? "", auth: j.keys?.auth ?? "" });
      setDone(true);
    } catch { setShow(false); } finally { setBusy(false); }
  }
  if (!show || !open) return null;
  return (<div role="dialog" aria-label="Turn on reminders" className="safe-top fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 push-drop">
    <div className="w-full max-w-md rounded-3xl bg-white border-2 border-line shadow-xl p-4 flex gap-3 items-center">
      <Bee pose="welcome" size={64} />
      <div className="min-w-0 flex-1">
        {done ? <div className="font-black">Reminders are on. See you daily!</div> : <>
          <div className="font-black leading-snug">Keep your streak alive</div>
          <div className="text-sm font-semibold text-muted leading-snug">Get a daily nudge to finish today&apos;s lesson.</div>
          <div className="mt-2 flex gap-2">
            <button type="button" disabled={busy} onClick={turnOn} className="btn btn-primary !py-2 !px-4 text-sm">Turn on</button>
            <button type="button" onClick={() => { localStorage.setItem("xs-push-later", String(Date.now())); setShow(false); }} className="px-3 py-2 text-sm font-black text-muted">Not now</button>
          </div></>}
      </div>
    </div></div>);
}

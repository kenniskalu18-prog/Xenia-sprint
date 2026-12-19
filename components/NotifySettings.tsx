"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

const KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";
const b64 = (s: string) => { const p = "=".repeat((4 - (s.length % 4)) % 4); const r = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(r, (c) => c.charCodeAt(0)); };

export function NotifySettings({ userId }: { userId: string }) {
  const [state, setState] = useState<"unsupported" | "off" | "on" | "blocked">("off");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!KEY || !("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) { setState("unsupported"); return; }
    if (Notification.permission === "denied") { setState("blocked"); return; }
    navigator.serviceWorker.ready.then((r) => r.pushManager.getSubscription()).then((s) => setState(s && Notification.permission === "granted" ? "on" : "off")).catch(() => {});
  }, []);
  const turnOn = async () => {
    setBusy(true);
    try {
      const perm = await Notification.requestPermission(); if (perm !== "granted") { setState(perm === "denied" ? "blocked" : "off"); return; }
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(KEY) }));
      const j = sub.toJSON();
      await supabaseBrowser().from("push_subscriptions").upsert({ endpoint: sub.endpoint, user_id: userId, p256dh: j.keys?.p256dh ?? "", auth: j.keys?.auth ?? "" });
      setState("on");
    } finally { setBusy(false); }
  };
  const turnOff = async () => {
    setBusy(true);
    try { const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription(); if (sub) { await supabaseBrowser().from("push_subscriptions").delete().eq("endpoint", sub.endpoint); await sub.unsubscribe(); } setState("off"); } finally { setBusy(false); }
  };
  const note = { unsupported: "This device or browser cannot receive reminders. Add the app to your home screen and try again.", blocked: "Notifications are blocked for this site. Allow them in your browser or phone settings.", off: "Get a nudge to keep your streak alive.", on: "Reminders are on for this device." }[state];
  return (<div className="flex items-center gap-3">
    <div className="min-w-0 flex-1"><div className="font-black">Study reminders</div><div className="text-xs font-semibold text-muted">{note}</div></div>
    {state === "off" && <button type="button" onClick={turnOn} disabled={busy} className="btn btn-gold">Turn on</button>}
    {state === "on" && <button type="button" onClick={turnOff} disabled={busy} className="btn">Turn off</button>}
  </div>);
}

"use client";
import { useEffect } from "react";
import { fmt, load, onDay, toMin, ymd } from "@/lib/planner";

/** Fires planner reminders while the app is open on this device. */
export function ReminderRunner({ userId }: { userId: string }) {
  useEffect(() => {
    async function tick() {
      if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
      const now = new Date(); const date = ymd(now); const nowMin = now.getHours() * 60 + now.getMinutes();
      const d = load(userId);
      let fired: Record<string, true> = {};
      try { fired = JSON.parse(localStorage.getItem("xs-planner-fired") ?? "{}"); } catch { /* ignore */ }
      for (const s of onDay(d, now.getDay())) {
        if (s.remind == null || d.done[date]?.[s.id]) continue;
        const at = toMin(s.start) - s.remind; const k = `${date}:${s.id}`;
        if (nowMin >= at && nowMin < at + 30 && !fired[k]) {
          fired[k] = true;
          const body = `${s.course}${s.goal ? `: ${s.goal}` : ""} at ${fmt(s.start)}`;
          try { const reg = await navigator.serviceWorker?.ready; if (reg) await reg.showNotification("Time to study", { body, icon: "/icons/icon-192.png", tag: k, data: { url: "/planner" } }); else new Notification("Time to study", { body }); } catch { /* ignore */ }
        }
      }
      for (const k of Object.keys(fired)) if (!k.startsWith(date)) delete fired[k];
      try { localStorage.setItem("xs-planner-fired", JSON.stringify(fired)); } catch { /* ignore */ }
    }
    tick(); const t = setInterval(tick, 30000); return () => clearInterval(t);
  }, [userId]);
  return null;
}

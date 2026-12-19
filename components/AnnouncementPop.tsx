"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

type A = { id: string; title: string; body: string };
const KEY = "xs-ann-seen";
/** A message the team sent to everyone opens once as a drawer from the bottom. Closing it marks it as read on this device. */
export function AnnouncementPop() {
  const [a, setA] = useState<A | null>(null);
  useEffect(() => {
    const t = setTimeout(async () => {
      try {
        const seen: string[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
        const since = new Date(Date.now() - 14 * 86400000).toISOString();
        const { data } = await supabaseBrowser().from("announcements").select("id,title,body").eq("published", true).is("cohort_id", null).gte("published_at", since).order("published_at", { ascending: false }).limit(5);
        const next = ((data ?? []) as A[]).find((x) => !seen.includes(x.id));
        if (next) setA(next);
      } catch { /* ignore */ }
    }, 1500);
    return () => clearTimeout(t);
  }, []);
  if (!a) return null;
  const close = () => { try { const seen: string[] = JSON.parse(localStorage.getItem(KEY) ?? "[]"); localStorage.setItem(KEY, JSON.stringify([a.id, ...seen].slice(0, 50))); } catch { /* ignore */ } setA(null); };
  return (<div className="fixed inset-0 z-[90] grid items-end" style={{ background: "rgba(0,0,0,.5)" }} onClick={close} role="presentation">
    <div role="dialog" aria-label={a.title} onClick={(e) => e.stopPropagation()} style={{ background: "var(--color-paper)", color: "var(--color-ink)", borderRadius: "28px 28px 0 0", width: "100%", maxWidth: 520, margin: "0 auto", padding: "16px 20px calc(20px + env(safe-area-inset-bottom, 0px))", animation: "sheetup .22s ease-out", maxHeight: "80dvh", overflowY: "auto" }}>
      <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
      <div className="flex items-start gap-3"><h2 className="flex-1 text-xl font-black leading-tight">{a.title}</h2>
        <button type="button" aria-label="Close" onClick={close} className="grid size-9 shrink-0 place-items-center rounded-full bg-snow text-muted"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></button></div>
      {a.body && <p className="mt-2 whitespace-pre-wrap font-semibold leading-relaxed text-muted">{a.body}</p>}
      <button type="button" onClick={close} className="btn btn-info mt-5 w-full">Got it</button>
    </div></div>);
}

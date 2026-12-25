"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Avatar } from "@/components/Avatar";
import { ClassLogo } from "@/components/ClassManager";
import { RequestButtons } from "@/components/RequestButtons";
import { Bee } from "@/components/Bee";

type N = { id: string; kind: string; title: string; body: string | null; link: string | null; request_id: string | null; read: boolean; created_at: string; actor_name: string | null; actor_username: string | null; actor_avatar: string | null; cohort_id: string | null };
type Data = { items: N[]; classes: Record<string, { name: string; avatar: string | null }> };
const ago = (t: string) => { const s = (Date.now() - new Date(t).getTime()) / 1000; return s < 90 ? "just now" : s < 3600 ? `${Math.round(s / 60)} min ago` : s < 86400 ? `${Math.round(s / 3600)} h ago` : `${Math.round(s / 86400)} d ago`; };
const Mini = ({ kind }: { kind: string }) => {
  const heart = kind === "like", chat = kind === "comment";
  if (!heart && !chat) return null;
  return <span className="absolute -bottom-1 -right-1 grid size-6 place-items-center rounded-full border-2 border-paper text-white" style={{ background: heart ? "var(--color-bad)" : "var(--color-info)" }} aria-hidden>
    {heart ? <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.500-4.700-9.500-9.500C1 8 3 4.500 6.500 4.500c2 0 3.500 1 5.500 3 2-2 3.500-3 5.500-3C21 4.500 23 8 21.500 11.500 19.500 16.300 12 21 12 21z" /></svg>
      : <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" /></svg>}</span>;
};

/** Every notification carries a picture: the person who did it, or the class it is about, or the app for system messages. */
export function NotificationList({ pendingIds }: { pendingIds: string[] }) {
  const sb = supabaseBrowser();
  const [d, setD] = useState<Data | null>(null);
  const load = useCallback(() => sb.rpc("my_notifications").then((r) => { if (r.data) setD(r.data as Data); }), [sb]);
  useEffect(() => { load(); const t = setInterval(() => { if (document.visibilityState === "visible") load(); }, 60_000); const v = () => { if (document.visibilityState === "visible") load(); }; document.addEventListener("visibilitychange", v); return () => { clearInterval(t); document.removeEventListener("visibilitychange", v); }; }, [load]);
  if (!d) return <div className="space-y-2">{[0, 1, 2].map((i) => <div key={i} className="skel h-20" />)}</div>;
  if (!d.items.length) return (
    <div className="flex flex-col items-center text-center gap-3 py-16">
      <Bee pose="welcome" size={110} />
      <h2 className="text-lg font-black">You are all caught up</h2>
      <p className="text-sm font-semibold text-muted max-w-xs">Requests to join your class, replies, likes and class news show up here.</p>
    </div>);
  const pending = new Set(pendingIds);
  return (<ul className="space-y-2">{d.items.map((n) => {
    const cls = n.cohort_id ? d.classes[n.cohort_id] : null;
    const classy = n.kind === "class" || n.kind === "join_answer";
    const pic = classy && cls ? <span className="relative shrink-0"><ClassLogo avatar={cls.avatar} name={cls.name} size={52} />{n.actor_name && <span className="absolute -bottom-1 -right-1 rounded-full border-2 border-paper"><Avatar avatar={n.actor_avatar} name={n.actor_name} size={24} /></span>}</span>
      : n.actor_name ? <span className="relative shrink-0"><Avatar avatar={n.actor_avatar} name={n.actor_name} size={52} /><Mini kind={n.kind} /></span>
      : <span className="shrink-0 grid size-[52px] place-items-center rounded-full bg-snow"><Bee pose="welcome" size={40} /></span>;
    const text = (<span className="min-w-0 flex-1"><span className="block font-black leading-snug">{n.title}</span>{n.body && <span className={`block text-sm font-semibold text-muted whitespace-pre-line break-words ${n.title.startsWith("Message from ") ? "" : "line-clamp-3"}`}>{n.body}</span>}<span className="block text-xs font-bold text-muted mt-0.5">{ago(n.created_at)}</span></span>);
    const inner = <>{pic}{text}{!n.read && <span className="shrink-0 size-2.5 rounded-full" style={{ background: "var(--color-info)" }} aria-label="New" />}</>;
    const ask = n.kind === "join_request" && n.request_id && pending.has(n.request_id);
    return (<li key={n.id} className="card !p-3 space-y-2" style={n.read ? undefined : { borderColor: "color-mix(in srgb, var(--color-info) 55%, transparent)" }}>
      {n.link && !ask ? <Link href={n.link} className="flex items-center gap-3">{inner}</Link> : <div className="flex items-center gap-3">{inner}</div>}
      {ask && <div className="flex justify-end"><RequestButtons id={n.request_id!} /></div>}
    </li>);
  })}</ul>);
}

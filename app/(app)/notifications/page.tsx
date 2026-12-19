import Link from "next/link";
import { requireUser } from "@/lib/session";
import { RequestButtons } from "@/components/RequestButtons";
import { MarkRead } from "@/components/MarkRead";

export const metadata = { title: "Notifications" };
export const dynamic = "force-dynamic";
const ago = (t: string) => { const s = (Date.now() - new Date(t).getTime()) / 1000; return s < 90 ? "just now" : s < 3600 ? `${Math.round(s / 60)} min ago` : s < 86400 ? `${Math.round(s / 3600)} h ago` : `${Math.round(s / 86400)} d ago`; };

export default async function Notifications() {
  const { sb } = await requireUser();
  const { data } = await sb.from("notifications").select("id,kind,title,body,link,request_id,read,created_at").order("created_at", { ascending: false }).limit(50);
  const reqIds = (data ?? []).map((n) => n.request_id).filter(Boolean) as string[];
  const { data: reqs } = reqIds.length ? await sb.rpc("my_pending_requests") : { data: [] as { id: string }[] };
  const pending = new Set(((reqs ?? []) as { id: string }[]).map((r) => r.id));
  return (<>
    <MarkRead />
    <h1 className="text-2xl font-black">Notifications</h1>
    {(data ?? []).length === 0 && (
      <div className="flex flex-col items-center text-center gap-3 py-16">
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-[#F1ECFD] text-[#6A3DE0]">
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10.3 20a2 2 0 0 0 3.4 0" /></svg>
        </span>
        <h2 className="text-lg font-black">You are all caught up</h2>
        <p className="text-sm font-semibold text-muted max-w-xs">No notifications right now. Requests to join your class and replies to yours will show up here.</p>
      </div>)}
    <ul className="space-y-2">{(data ?? []).map((n) => (
      <li key={n.id} className={`card flex flex-wrap items-center justify-between gap-3 ${n.read ? "" : "!border-[#6A3DE0]"}`}>
        {n.link && (n.kind === "like" || n.kind === "comment") ? <Link href={n.link} className="flex items-center gap-3 min-w-0 flex-1"><span className="shrink-0 grid place-items-center size-10 rounded-full bg-snow" style={{ color: n.kind === "like" ? "var(--color-bad)" : "var(--color-info)" }}><svg width="22" height="22" viewBox="0 0 24 24" fill={n.kind === "like" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden>{n.kind === "like" ? <path d="M12 21s-8.5-5.2-8.5-11A4.7 4.7 0 0 1 12 7.4 4.7 4.7 0 0 1 20.5 10c0 5.8-8.5 11-8.5 11z" /> : <path d="M4 5h16v11H9l-5 4z" />}</svg></span><span className="min-w-0"><span className="block font-black">{n.title}</span><span className="block text-xs text-muted font-semibold truncate">{n.body ? `${n.body} · ` : ""}{ago(n.created_at)}</span></span></Link>
          : <div className="min-w-0"><div className="font-black">{n.title}</div><div className="text-xs text-muted font-semibold">{n.body ? `${n.body} · ` : ""}{ago(n.created_at)}</div></div>}
        {n.kind === "join_request" && n.request_id && pending.has(n.request_id) && <RequestButtons id={n.request_id} />}
      </li>))}</ul>
  </>);
}

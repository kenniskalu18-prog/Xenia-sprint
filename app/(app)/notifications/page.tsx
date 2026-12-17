import { requireUser } from "@/lib/session";
import { RequestButtons } from "@/components/RequestButtons";
import { MarkRead } from "@/components/MarkRead";

export const metadata = { title: "Notifications" };
export const dynamic = "force-dynamic";
const ago = (t: string) => { const s = (Date.now() - new Date(t).getTime()) / 1000; return s < 90 ? "just now" : s < 3600 ? `${Math.round(s / 60)} min ago` : s < 86400 ? `${Math.round(s / 3600)} h ago` : `${Math.round(s / 86400)} d ago`; };

export default async function Notifications() {
  const { sb } = await requireUser();
  const { data } = await sb.from("notifications").select("id,kind,title,body,request_id,read,created_at").order("created_at", { ascending: false }).limit(50);
  const reqIds = (data ?? []).map((n) => n.request_id).filter(Boolean) as string[];
  const { data: reqs } = reqIds.length ? await sb.rpc("my_pending_requests") : { data: [] as { id: string }[] };
  const pending = new Set(((reqs ?? []) as { id: string }[]).map((r) => r.id));
  return (<>
    <MarkRead />
    <h1 className="text-2xl font-black">Notifications</h1>
    {(data ?? []).length === 0 && <p className="card text-center font-bold text-muted">Nothing yet. Requests to join your class show up here.</p>}
    <ul className="space-y-2">{(data ?? []).map((n) => (
      <li key={n.id} className="card flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0"><div className="font-black">{n.title}</div><div className="text-xs text-muted font-semibold">{n.body ? `${n.body} · ` : ""}{ago(n.created_at)}</div></div>
        {n.kind === "join_request" && n.request_id && pending.has(n.request_id) && <RequestButtons id={n.request_id} />}
      </li>))}</ul>
  </>);
}

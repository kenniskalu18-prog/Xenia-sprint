import Link from "next/link";
import { requireUser } from "@/lib/session";
import { resolveReport } from "../actions";

export const metadata = { title: "Reports" };
export default async function Reports() {
  const { sb } = await requireUser();
  const { data } = await sb.from("reports").select("id,reason,created_at,question_id,resolved,questions(stem,lesson_id)").eq("resolved", false).order("created_at", { ascending: false });
  return (<><h1 className="text-2xl font-black">Reported questions</h1>
    <div className="card divide-y divide-line">{data?.map((r) => { const q = r.questions as unknown as { stem: string; lesson_id: string } | null; return (
      <div key={r.id} className="py-3 space-y-1 text-sm"><div className="font-bold">{q?.stem ?? "(question removed)"}</div><div>Reason: {r.reason}</div>
        <div className="flex gap-2">{q && <Link className="btn !min-h-9 !py-1" href={`/admin/lesson/${q.lesson_id}`}>Open lesson</Link>}
          <form action={resolveReport}><input type="hidden" name="id" value={r.id} /><button className="btn !min-h-9 !py-1">Mark resolved</button></form></div></div>); })}
      {!data?.length && <p className="text-muted py-2">No open reports.</p>}</div></>);
}

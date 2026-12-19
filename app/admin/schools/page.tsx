import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export default async function Schools() {
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc("admin_schools");
  if (error) redirect("/admin");
  const d = data as { schools: { school: string; n: number }[]; unset: number };
  const total = d.schools.reduce((n, s) => n + s.n, 0);
  return (<div className="max-w-xl mx-auto space-y-5">
    <h1 className="text-3xl">Schools</h1>
    <p className="font-semibold text-muted">{total} people have told us their school. {d.unset} have not yet.</p>
    <ul className="space-y-2">{d.schools.map((s) => (<li key={s.school} className="flex items-center justify-between gap-3 rounded-2xl border-2 border-line px-4 py-3 font-black"><span className="min-w-0 truncate">{s.school}</span><span className="tabular-nums text-info">{s.n}</span></li>))}
      {!d.schools.length && <li className="font-semibold text-muted">No schools yet.</li>}</ul>
  </div>);
}

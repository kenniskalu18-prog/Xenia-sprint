import Link from "next/link";
import { requireUser } from "@/lib/session";
import { Icon } from "@/components/Icons";

export const metadata = { title: "My shared links" };
export const dynamic = "force-dynamic";
type R = { name: string; username: string; score: number; total: number; at: string };
type L = { code: string; label: string; path: string; plays: number; results: R[] };
/** Links the learner has shared, with the results people chose to show them. */
export default async function Links() {
  const { sb } = await requireUser();
  const { data } = await sb.rpc("my_share_links");
  const list = (data ?? []) as L[];
  return (<div className="max-w-xl mx-auto space-y-5">
    <div className="flex items-center gap-3"><Link href="/blitz" aria-label="Back" className="text-ink"><Icon name="back" size={26} /></Link><h1 className="text-2xl">My shared links</h1></div>
    <p className="font-semibold text-muted">People can tick a box to show you their score. Only the ones who tick it are listed by name.</p>
    {list.length === 0 ? <p className="text-sm font-bold text-muted">You have not shared a Blitz yet. Use the Share button on a Blitz or on its results.</p>
      : list.map((l) => (<section key={l.code} className="rounded-3xl border-2 border-line p-4 space-y-2">
        <div className="flex items-center justify-between gap-2"><h2 className="text-lg truncate">{l.label || "Shared Blitz"}</h2><span className="text-xs font-black text-muted shrink-0">{l.plays} played</span></div>
        {l.results.length === 0 ? <p className="text-sm font-bold text-muted">No shared results yet.</p>
          : <ul className="divide-y divide-line">{l.results.map((r, i) => <li key={i} className="flex items-center justify-between py-2"><Link href={`/u/${r.username}`} className="font-black">{r.name}</Link><span className="font-black">{r.score}/{r.total}</span></li>)}</ul>}
      </section>))}
  </div>);
}

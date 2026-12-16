import { requireUser } from "@/lib/session";

export const metadata = { title: "Flagged accounts" };
type Row = { user_id: string; display_name: string; reasons: string[]; answers_7d: number; fast_pct: number; first_try_pct: number; week_xp: number };
export default async function Flags() {
  const { sb } = await requireUser();
  const { data, error } = await sb.rpc("admin_flags");
  const rows = (data ?? []) as Row[];
  return (<>
    <h1 className="text-2xl font-black">Flagged accounts</h1>
    <p className="text-sm text-muted font-semibold">These are prompts to take a look, not proof of cheating, and nobody is penalised automatically. Daily XP is capped for everyone, so a flag here means the pattern is unusual, not that XP was lost. Checked over the last 7 days:</p>
    <ul className="text-sm text-muted list-disc pl-5">
      <li>Half or more of answers given in under 2.5 seconds (20 or more answers).</li>
      <li>Every first-try answer correct across 60 or more answers.</li>
      <li>Week XP of at least 400 and 3 times the cohort median.</li></ul>
    {error && <p className="text-bad font-bold">Could not load flags: {error.message}</p>}
    <div className="card divide-y divide-line">
      {rows.map((r) => (<div key={r.user_id} className="py-3 space-y-1">
        <div className="font-black">{r.display_name}</div>
        <ul className="text-sm font-bold list-disc pl-5">{r.reasons.map((x) => <li key={x}>{x}</li>)}</ul>
        <div className="text-xs text-muted font-semibold">{r.answers_7d} answers this week · {r.fast_pct}% under 2.5s · {r.first_try_pct}% correct first time · {r.week_xp} XP this week</div></div>))}
      {!rows.length && !error && <p className="text-muted py-2">Nobody is flagged right now.</p>}</div></>);
}

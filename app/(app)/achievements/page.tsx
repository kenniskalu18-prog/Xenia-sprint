import { requireUser } from "@/lib/session";

export const metadata = { title: "Badges" };
export default async function Achievements() {
  const { sb } = await requireUser();
  const [{ data: all }, { data: mine }] = await Promise.all([
    sb.from("achievements").select("code,name,description").order("position"), sb.from("user_achievements").select("code,earned_at")]);
  const got = new Map((mine ?? []).map((m) => [m.code, m.earned_at as string]));
  return (<>
    <h1 className="text-2xl font-black">Badges</h1>
    <p className="text-sm text-muted">{got.size} of {all?.length ?? 0} unlocked.</p>
    <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {all?.map((a) => { const at = got.get(a.code); return (
        <li key={a.code} className={`card text-center space-y-1 ${at ? "border-gold bg-gold-soft" : "opacity-70"}`}>
          <div className={`mx-auto size-14 rounded-full grid place-items-center text-2xl border-4 ${at ? "bg-gold border-ink" : "bg-line border-line"}`} aria-hidden>{at ? "★" : "🔒"}</div>
          <div className="font-black text-sm">{a.name}</div><div className="text-xs text-muted">{a.description}</div>
          <div className="text-[11px] font-bold">{at ? `Earned ${new Date(at).toLocaleDateString("en-GB")}` : "Locked"}</div></li>); })}
    </ul></>);
}

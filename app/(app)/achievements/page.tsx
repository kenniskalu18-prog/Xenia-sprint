import { requireUser } from "@/lib/session";
import { ProgressBar } from "@/components/ui";
import { Bee } from "@/components/Bee";

export const metadata = { title: "Badges" };
const EMOJI = ["🐣", "🔥", "⚡", "🎯", "📚", "🧠", "🏅", "🌟", "💯", "🚀", "🏆", "🎓"];
export default async function Achievements() {
  const { sb } = await requireUser();
  const [{ data: all }, { data: mine }] = await Promise.all([
    sb.from("achievements").select("code,name,description").order("position"), sb.from("user_achievements").select("code,earned_at")]);
  const got = new Map((mine ?? []).map((m) => [m.code, m.earned_at as string]));
  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center gap-4"><Bee pose="celebrate" size={96} /><div className="flex-1 space-y-2"><h1 className="text-2xl">Badges</h1>
        <ProgressBar value={got.size} max={all?.length ?? 1} label="Badges unlocked" /><p className="text-sm font-bold text-muted">{got.size} of {all?.length ?? 0} unlocked</p></div></div>
      <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {all?.map((a, i) => { const at = got.get(a.code); return (
          <li key={a.code} className={`card text-center space-y-1.5 ${at ? "!border-gold bg-gold-soft" : ""}`}>
            <div className={`mx-auto size-20 rounded-full grid place-items-center text-4xl ${at ? "bg-gold shadow-[0_5px_0_var(--color-gold-dark)]" : "bg-line grayscale opacity-60"}`} aria-hidden>{EMOJI[i % EMOJI.length]}</div>
            <div className="font-black leading-tight">{a.name}</div><div className="text-xs text-muted font-semibold">{a.description}</div>
            <div className={`text-[11px] font-black uppercase tracking-wide ${at ? "text-gold-deep" : "text-muted"}`}>{at ? `Earned ${new Date(at).toLocaleDateString("en-GB")}` : "Locked"}</div></li>); })}
      </ul></div>);
}

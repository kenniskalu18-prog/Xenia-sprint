import { requireUser } from "@/lib/session";
import { ProgressBar } from "@/components/ui";
import { Bee } from "@/components/Bee";
import { BadgeArt, badgeTier } from "@/components/BadgeArt";

export const metadata = { title: "Achievements" };
const TIER: Record<string, string> = { bronze: "Bronze", silver: "Silver", gold: "Gold", ember: "Fire", ruby: "Ruby", sapphire: "Sapphire", amethyst: "Amethyst", emerald: "Emerald", obsidian: "Legend" };
export default async function Achievements() {
  const { sb } = await requireUser();
  const [{ data: all }, { data: mine }] = await Promise.all([
    sb.from("achievements").select("code,name,description").order("position"), sb.from("user_achievements").select("code,earned_at")]);
  const got = new Map((mine ?? []).map((m) => [m.code, m.earned_at as string]));
  const list = all ?? [];
  const earned = list.filter((a) => got.has(a.code)).sort((a, b) => (got.get(b.code)! > got.get(a.code)! ? 1 : -1));
  const locked = list.filter((a) => !got.has(a.code));
  const card = (a: { code: string; name: string; description: string }, i: number) => {
    const at = got.get(a.code);
    return (
      <li key={a.code} className={`bcard ${at ? "is-earned" : ""}`} style={{ ["--d" as string]: `${(i % 6) * -0.7}s` }}>
        <div className="bcard-art"><BadgeArt code={a.code} earned={!!at} size={96} /></div>
        <div className="font-black leading-tight">{a.name}</div>
        <div className="text-xs text-muted font-semibold leading-snug">{a.description}</div>
        <span className={`bcard-tag ${at ? "on" : ""}`}>{at ? `Earned ${new Date(at).toLocaleDateString("en-GB")}` : `${TIER[badgeTier(a.code)]} · Locked`}</span>
      </li>);
  };
  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="badge-hero">
        <span className="mascot3d"><span className="m-body"><Bee pose="celebrate" size={104} /></span></span>
        <div className="flex-1 space-y-2 relative"><h1 className="text-2xl text-white">Achievements</h1>
          <ProgressBar value={got.size} max={list.length || 1} label="Achievements unlocked" />
          <p className="text-sm font-black text-white/90">{got.size} of {list.length} unlocked</p></div>
      </div>
      {earned.length > 0 && <section aria-label="Earned achievements" className="space-y-3"><h2 className="text-lg">Unlocked</h2><ul className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">{earned.map(card)}</ul></section>}
      {locked.length > 0 && <section aria-label="Locked achievements" className="space-y-3"><h2 className="text-lg">{earned.length ? "Still to earn" : "Achievements to earn"}</h2><ul className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">{locked.map(card)}</ul></section>}
    </div>);
}

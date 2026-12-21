import { requireUser } from "@/lib/session";
import { ProgressBar } from "@/components/ui";
import { Bee } from "@/components/Bee";
import { BadgeArt, badgeTier } from "@/components/BadgeArt";
import { BossTrophy } from "@/components/ClinicalArt";
import { loadLearn } from "@/lib/learn";

export const metadata = { title: "Achievements" };
const TIER: Record<string, string> = { bronze: "Bronze", silver: "Silver", gold: "Gold", ember: "Fire", ruby: "Ruby", sapphire: "Sapphire", amethyst: "Amethyst", emerald: "Emerald", obsidian: "Legend" };
export default async function Achievements() {
  const { sb, user } = await requireUser();
  const { courses, doneIds } = await loadLearn(sb, user.id);
  const trophies = courses.flatMap((c) => c.modules).flatMap((m) => { const b = m.lessons.find((l) => l.title.startsWith("Final Boss")); return b ? [{ id: b.id, code: m.code, title: m.title, got: doneIds.has(b.id) }] : []; });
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
        <span className="mascot3d"><span className="m-body"><Bee pose="cheer" size={104} /></span></span>
        <div className="flex-1 space-y-2 relative"><h1 className="text-2xl text-white">Achievements</h1>
          <ProgressBar value={got.size} max={list.length || 1} label="Achievements unlocked" />
          <p className="text-sm font-black text-white/90">{got.size} of {list.length} unlocked</p></div>
      </div>
      {trophies.length > 0 && <section aria-label="Trophy cabinet" className="space-y-3"><h2 className="text-lg">Trophy cabinet</h2>
        <p className="text-sm font-semibold text-muted">Beat the Final Boss of a module to win its gold trophy. {trophies.filter((t) => t.got).length} of {trophies.length} won.</p>
        <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">{trophies.map((t) => (
          <li key={t.id} className="rounded-2xl border-2 border-b-4 p-3 text-center space-y-1" style={{ borderColor: t.got ? "#FFC800" : "var(--color-line)", background: t.got ? "linear-gradient(160deg,#FFF6C2,#FFE27A)" : "var(--color-paper)", color: t.got ? "#4A3000" : undefined }}>
            <BossTrophy id={`c-${t.id}`} className="mx-auto" style={{ width: 84, height: 84, filter: t.got ? "drop-shadow(0 4px 3px rgba(90,50,0,.3))" : "grayscale(1) opacity(.45)" }} />
            <div className="font-black leading-tight">{t.code}</div>
            <div className="text-xs font-semibold leading-snug" style={{ opacity: .8 }}>{t.title}</div>
            <div className="text-[11px] font-black uppercase tracking-wide">{t.got ? "Trophy won" : "Locked"}</div>
          </li>))}</ul></section>}
      {earned.length > 0 && <section aria-label="Earned achievements" className="space-y-3"><h2 className="text-lg">Unlocked</h2><ul className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">{earned.map(card)}</ul></section>}
      {locked.length > 0 && <section aria-label="Locked achievements" className="space-y-3"><h2 className="text-lg">{earned.length ? "Still to earn" : "Achievements to earn"}</h2><ul className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">{locked.map(card)}</ul></section>}
    </div>);
}

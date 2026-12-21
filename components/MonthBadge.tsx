import { Mascot, type CharName } from "@/components/Mascot";

export const MONTH_GOAL = 10000;
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const MONTH_CHAR: CharName[] = ["helix", "heartley", "femo", "scopey", "flexo", "mito", "lungo", "beaker", "neura", "cranio", "nephra", "germina"];
export const MONTH_TONE: [string, string][] = [["#CFE0FF", "#2F6BFF"], ["#FFD0D6", "#EF4B5A"], ["#D6F5C8", "#58CC02"], ["#C8F1F5", "#1AA6B7"], ["#FFD9EC", "#E86AB0"], ["#FFF0A8", "#FFB020"],
  ["#FFE0D6", "#F08A70"], ["#D8F8B0", "#7ACC1F"], ["#E3D4FF", "#8B5CF6"], ["#FFE0B8", "#FF8A1F"], ["#FFD2C4", "#B5432E"], ["#E8FFB0", "#86D420"]];

/** A monthly medal: coloured with the month's character once that month's XP goal is reached, grey until then. */
export function MonthBadge({ month, year, xp, size = 84, label = true, future = false }: { month: number; year: number; xp: number; size?: number; label?: boolean; future?: boolean }) {
  const earned = xp >= MONTH_GOAL; const [lo, hi] = MONTH_TONE[month % 12];
  const face = earned ? `radial-gradient(circle at 32% 24%, ${lo}, ${hi} 85%)` : "radial-gradient(circle at 32% 24%, var(--color-snow), var(--color-line) 90%)";
  return (<div className="grid justify-items-center gap-1" style={{ width: size }} role="img" aria-label={`${MONTHS[month]} ${year}: ${earned ? "badge earned" : future ? "not yet" : `${xp} of ${MONTH_GOAL} XP`}`}>
    <div className="relative rounded-full" style={{ width: size, height: size, background: face, boxShadow: earned ? `0 3px 0 ${hi}` : "0 3px 0 var(--color-line)", border: `${Math.max(3, size * 0.06)}px solid ${earned ? "rgba(255,255,255,.55)" : "var(--color-line)"}` }}>
      <span className="absolute left-1/2 grid place-items-center" style={{ top: size * 0.08, marginLeft: -(size * 0.62) / 2, opacity: earned ? 1 : future ? 0.2 : 0.4, filter: earned ? "none" : "grayscale(1)" }}><Mascot name={MONTH_CHAR[month % 12]} size={size * 0.62} label="" still /></span>
    </div>
    {label && <div className="text-xs font-black text-muted">{MONTHS[month]}</div>}
  </div>);
}
export const monthName = (m: number) => MONTHS[m];

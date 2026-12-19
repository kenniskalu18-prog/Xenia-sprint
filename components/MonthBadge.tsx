import { Char, CHARS } from "@/components/Characters";

const TONES = ["#58CC02", "#1CB0F6", "#CE82FF", "#FF9600", "#FF4B4B", "#FFC800"];
/** A monthly medal: the month, one of the characters, and a ring that fills as the month's XP goal is reached. */
export function MonthBadge({ month, year, pct, size = 84 }: { month: number; year: number; pct: number; size?: number }) {
  const tone = TONES[month % TONES.length], earned = pct >= 100;
  const r = 46, C = 2 * Math.PI * r;
  const name = new Date(year, month, 1).toLocaleDateString("en-GB", { month: "short" });
  return (<div className="grid justify-items-center gap-1" style={{ width: size }} role="img" aria-label={`${name} ${year}: ${earned ? "badge earned" : `${pct} percent of the goal`}`}>
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-line)" strokeWidth="6" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={tone} strokeWidth="6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - Math.min(100, pct) / 100)} transform="rotate(-90 50 50)" />
        <circle cx="50" cy="50" r="37" fill={earned ? tone : "var(--color-snow)"} fillOpacity={earned ? 0.22 : 1} />
      </svg>
      <div className="absolute inset-0 grid place-items-center" style={{ opacity: earned ? 1 : 0.45, filter: earned ? "none" : "grayscale(1)" }}><Char kind={CHARS[month % CHARS.length]} size={size * 0.56} /></div>
    </div>
    <div className="text-[11px] font-black uppercase tracking-wide text-muted">{name}</div>
  </div>);
}

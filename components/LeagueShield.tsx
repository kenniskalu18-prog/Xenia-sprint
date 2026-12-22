import type { League } from "@/lib/league";

const HEX = "M50 7 L87 28 V72 L50 93 L13 72 V28 Z";
const SHIELD = "M50 7 L86 19 V54 C86 74 70 86 50 94 C30 86 14 74 14 54 V19 Z";

/** Chunky 3D league badge (thick lip, bevelled face, bee emblem). Greyed out when not reached. */
export function LeagueShield({ league, size = 72, locked = false, shield = false, label }: { league: League; size?: number; locked?: boolean; shield?: boolean; label?: string }) {
  const id = `lg-${league.key}${locked ? "-x" : ""}-${size}`;
  const idx = ["bronze", "silver", "gold", "sapphire", "ruby", "emerald", "amethyst", "pearl", "obsidian", "diamond"].indexOf(league.key);
  const d = idx >= 3 && !shield ? HEX : SHIELD;
  const [hi, mid, lo] = locked ? ["#E9E9EE", "#CFCFD7", "#A9A9B4"] : [league.c1, league.c2, league.c3];
  const ink = locked ? "#8B8B97" : league.c3;
  const sc = (s: number) => `translate(50 50) scale(${s}) translate(-50 -50)`;
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 100 110" role="img" aria-label={label ?? `${league.name} league${locked ? ", locked" : ""}`} className="shrink-0 overflow-visible">
      <defs>
        <linearGradient id={id + "f"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={hi} /><stop offset="1" stopColor={mid} /></linearGradient>
        <linearGradient id={id + "i"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mid} /><stop offset="1" stopColor={hi} /></linearGradient>
        <clipPath id={id + "b"}><ellipse cx="50" cy="55" rx="11" ry="15" /></clipPath>
      </defs>
      {/* depth lip */}
      <path d={d} transform="translate(0 9)" fill={lo} stroke={lo} strokeWidth="9" strokeLinejoin="round" />
      {/* face */}
      <path d={d} fill={`url(#${id}f)`} stroke={`url(#${id}f)`} strokeWidth="9" strokeLinejoin="round" />
      {/* top sheen */}
      <path d={d} transform={sc(0.93)} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeLinejoin="round" />
      {/* inset panel */}
      <path d={d} transform={sc(0.7)} fill={`url(#${id}i)`} stroke={`url(#${id}i)`} strokeWidth="9" strokeLinejoin="round" />
      <path d={d} transform={sc(0.7)} fill="none" stroke={lo} strokeOpacity=".35" strokeWidth="2" strokeLinejoin="round" />
      {/* bee emblem */}
      <g transform="translate(0 -1)">
        <ellipse cx="41" cy="42" rx="9" ry="5.6" transform="rotate(-28 41 42)" fill="#fff" fillOpacity=".85" stroke={ink} strokeOpacity=".5" strokeWidth="1.5" />
        <ellipse cx="59" cy="42" rx="9" ry="5.6" transform="rotate(28 59 42)" fill="#fff" fillOpacity=".85" stroke={ink} strokeOpacity=".5" strokeWidth="1.5" />
        <ellipse cx="50" cy="55" rx="11" ry="15" fill="#fff" />
        <g clipPath={`url(#${id}b)`} fill={ink}><rect x="36" y="50" width="28" height="5" /><rect x="36" y="60" width="28" height="5" /></g>
        <ellipse cx="50" cy="55" rx="11" ry="15" fill="none" stroke={ink} strokeWidth="2" />
        <path d="M46 40 q-3 -6 -6 -7 M54 40 q3 -6 6 -7" fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>);
}

import type { League } from "@/lib/league";
/** Metal shield for a league tier. Greyed out when not reached. */
export function LeagueShield({ league, size = 72, locked = false }: { league: League; size?: number; locked?: boolean }) {
  const id = `ls-${league.key}${locked ? "-x" : ""}`;
  const [a, b, c] = locked ? ["#F1F1F4", "#D5D5DC", "#A3A3AD"] : [league.c1, league.c2, league.c3];
  return (
    <svg width={size} height={size * 1.12} viewBox="0 0 100 112" role="img" aria-label={`${league.name} league${locked ? ", locked" : ""}`} className="shrink-0">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset=".55" stopColor={b} /><stop offset="1" stopColor={c} /></linearGradient>
        <linearGradient id={id + "s"} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".75" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <path d="M50 4 L92 18 V54 C92 82 74 98 50 108 C26 98 8 82 8 54 V18 Z" fill={c} />
      <path d="M50 8 L88 20 V54 C88 79 72 94 50 103 C28 94 12 79 12 54 V20 Z" fill={`url(#${id})`} stroke="#231F20" strokeOpacity=".85" strokeWidth="3" strokeLinejoin="round" />
      <path d="M50 18 L78 27 V54 C78 73 66 85 50 92 C34 85 22 73 22 54 V27 Z" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2.5" />
      <path d="M50 30 l6.2 12.6 13.9 2-10 9.8 2.4 13.8L50 61.600 37.500 68.200l2.400-13.800-10-9.800 13.900-2z" fill="#fff" fillOpacity={locked ? 0.6 : 0.92} stroke="#231F20" strokeOpacity=".5" strokeWidth="2" strokeLinejoin="round" />
      <path d="M14 22 L50 9 L50 40 L14 54 Z" fill={`url(#${id}s)`} opacity=".7" />
    </svg>);
}

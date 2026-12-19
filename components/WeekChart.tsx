/** Weekly XP lines, Sunday to Saturday: theirs in blue and yours in grey, like the profile chart in the reference. */
export function WeekChart({ them, mine, todayIdx }: { them: number[]; mine: number[]; todayIdx: number }) {
  const W = 340, H = 190, L = 38, R = 14, T = 12, B = 28; const days = ["S", "M", "T", "W", "T", "F", "S"];
  const max = Math.max(10, ...them.slice(0, todayIdx + 1), ...mine.slice(0, todayIdx + 1)); const step = Math.ceil(max / 3 / 5) * 5 || 5; const top = step * 3;
  const x = (i: number) => L + (i * (W - L - R)) / 6; const y = (v: number) => T + (1 - v / top) * (H - T - B);
  const pts = (a: number[]) => a.slice(0, todayIdx + 1).map((v, i) => [x(i), y(v)] as const);
  const line = (a: number[]) => pts(a).map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`).join(" ");
  return (<svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Weekly XP">
    {[0, 1, 2, 3].map((k) => <g key={k}><line x1={L} x2={W - R} y1={y(k * step)} y2={y(k * step)} stroke="var(--color-line)" strokeWidth="1.5" /><text x={L - 8} y={y(k * step) + 4} textAnchor="end" fontSize="11" fontWeight="800" fill="var(--color-muted)">{k * step}</text></g>)}
    {days.map((d, i) => <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--color-muted)">{d}</text>)}
    <path d={line(mine)} fill="none" stroke="var(--color-muted)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity=".7" />
    {pts(mine).map(([px, py], i) => <circle key={`m${i}`} cx={px} cy={py} r="4.5" fill="var(--color-muted)" opacity=".7" />)}
    <path d={line(them)} fill="none" stroke="var(--color-info)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    {pts(them).map(([px, py], i) => <circle key={`t${i}`} cx={px} cy={py} r="5" fill="var(--color-info)" />)}
  </svg>);
}

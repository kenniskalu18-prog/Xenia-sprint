/** Circular progress ring. Colours come from the surrounding theme vars. */
export function Ring({ value, max, size = 56, stroke = 7, track = "rgba(255,255,255,.28)", color = "#fff", children }: { value: number; max: number; size?: number; stroke?: number; track?: string; color?: string; children?: React.ReactNode }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, p = max > 0 ? Math.min(1, value / max) : 0;
  return (
    <span className="relative inline-grid place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${Math.round(p * 100)}% complete`}>
      <svg width={size} height={size} className="-rotate-90 absolute inset-0" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} />
      </svg>
      <span className="relative text-[11px] font-black" style={{ color }}>{children ?? `${Math.round(p * 100)}%`}</span>
    </span>
  );
}

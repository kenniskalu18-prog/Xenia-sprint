/** Small original characters for badges: Heart, Brain, Bone and Flask. Flat shapes, theme independent. */
export type CharKind = "heart" | "brain" | "bone" | "flask";
export const CHARS: CharKind[] = ["heart", "brain", "bone", "flask"];

export function CharInner({ kind }: { kind: CharKind }) {
  const eyes = (<g><ellipse cx="40" cy="46" rx="6" ry="7.500" fill="#fff" /><ellipse cx="60" cy="46" rx="6" ry="7.500" fill="#fff" /><circle cx="41.500" cy="47" r="3.200" fill="#2B2B2B" /><circle cx="58.500" cy="47" r="3.200" fill="#2B2B2B" /><circle cx="42.600" cy="45.600" r="1" fill="#fff" /><circle cx="59.600" cy="45.600" r="1" fill="#fff" /><path d="M42 59 Q50 66 58 59" fill="none" stroke="#2B2B2B" strokeWidth="2.800" strokeLinecap="round" /></g>);
  const body = {
    heart: <><path d="M50 84 C14 58 14 24 34 22 C42 22 48 27 50 33 C52 27 58 22 66 22 C86 24 86 58 50 84Z" fill="#EF4B5A" /><path d="M30 30 C26 34 25 40 27 44" stroke="#fff" strokeOpacity=".55" strokeWidth="4" strokeLinecap="round" fill="none" /></>,
    brain: <><path d="M50 20 C36 14 22 22 24 34 C14 38 14 54 24 58 C22 70 36 80 50 74 C64 80 78 70 76 58 C86 54 86 38 76 34 C78 22 64 14 50 20Z" fill="#F29AC0" /><path d="M50 22 V72 M34 32 C40 36 40 42 34 46 M66 32 C60 36 60 42 66 46" stroke="#D2699A" strokeWidth="3" strokeLinecap="round" fill="none" /></>,
    bone: <><path d="M26 34 C14 32 12 48 24 50 C14 56 20 72 32 66 L68 66 C80 72 86 56 76 50 C88 48 86 32 74 34 C70 24 58 28 56 34 L44 34 C42 28 30 24 26 34Z" fill="#F4E8CF" stroke="#D8C49A" strokeWidth="3" strokeLinejoin="round" /></>,
    flask: <><path d="M42 16 H58 V36 L80 74 C84 82 80 86 72 86 H28 C20 86 16 82 20 74 L42 36Z" fill="#5CC8F2" /><path d="M30 66 H70 L78 78 C80 82 78 84 72 84 H28 C22 84 20 82 22 78Z" fill="#2F9BD0" /><rect x="38" y="12" width="24" height="8" rx="4" fill="#E6EDF5" /></>,
  }[kind];
  const ey = kind === "flask" ? 8 : kind === "bone" ? 2 : 0;
  return (<>{body}<g transform={`translate(0 ${ey})`}>{eyes}</g></>);
}

export function Char({ kind, size = 64 }: { kind: CharKind; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden><CharInner kind={kind} /></svg>;
}

import type { ReactNode } from "react";

/** Small drawn icons and picture blocks for the prize and help pages. */
const PATHS = {
  calendar: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  plan: <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.500-1-8-4-8-9V6z" /><path d="M8.5 12l2.500 2.500 4.500-5" /></>,
  eye: <><path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" /></>,
  book: <><path d="M4 5a3 3 0 0 1 3-2h13v16H7a3 3 0 0 0-3 2z" /><path d="M4 21V5" /></>,
  check: <><circle cx="12" cy="12" r="9" /><path d="M8 12.500l2.500 2.500L16 9.500" /></>,
  flag: <><path d="M5 21V4M5 4h13l-3 4.500 3 4.500H5" /></>,
  star: <path d="M12 3l2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9z" />,
  bolt: <path d="M13 3L5 14h6l-1 7 8-11h-6z" />,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
  bank: <><path d="M3 10l9-6 9 6zM5 10v8M10 10v8M14 10v8M19 10v8M3 21h18" /></>,
  trophy: <><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8" /></>,
} as const;
export type IconName = keyof typeof PATHS;
export const Glyph = ({ name, size = 24 }: { name: IconName; size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{PATHS[name]}</svg>;

const TONES = { gold: "var(--color-gold)", green: "#3faa3c", blue: "#2f8fe0", pink: "#e8558f", purple: "#8b5cf6" } as const;
export type Tone = keyof typeof TONES;
const soft = (t: Tone, n = 16) => `color-mix(in srgb, ${TONES[t]} ${n}%, transparent)`;

/** A row of picture tiles: icon on a tinted circle with a few words under it. */
export function Tiles({ items, cols = 3 }: { items: { icon: IconName; tone: Tone; big: ReactNode; small?: ReactNode }[]; cols?: 2 | 3 }) {
  return (<ul className={`grid gap-2 ${cols === 2 ? "grid-cols-2" : "grid-cols-3"}`}>{items.map((x, i) => (
    <li key={i} className="grid content-start justify-items-center gap-1 rounded-2xl px-2 py-3 text-center" style={{ background: soft(x.tone, 12) }}>
      <span className="grid size-11 place-items-center rounded-full" style={{ background: soft(x.tone, 26), color: x.tone === "gold" ? "var(--color-gold-deep)" : TONES[x.tone] }}><Glyph name={x.icon} /></span>
      <span className="text-sm font-black leading-tight">{x.big}</span>{x.small && <span className="text-[11px] font-bold leading-tight text-muted">{x.small}</span>}
    </li>))}</ul>);
}

/** Steps joined by a line, left to right. */
export function Steps({ items }: { items: { icon: IconName; text: string }[] }) {
  return (<ol className="grid grid-cols-3">{items.map((x, i) => (<li key={x.text} className="relative grid justify-items-center gap-1 text-center">
    {i > 0 && <span aria-hidden className="absolute right-1/2 top-5 h-1 w-full -translate-y-1/2" style={{ background: soft("gold", 55) }} />}
    <span className="relative z-10 grid size-10 place-items-center rounded-full bg-gold text-black"><Glyph name={x.icon} size={20} /></span>
    <span className="px-1 text-xs font-black leading-tight">{x.text}</span></li>))}</ol>);
}

/** How the monthly score is made up. */
export function ScoreBar() {
  const parts: [string, string, number, Tone][] = [["XP", "100", 100, "gold"], ["Accuracy", "+30%", 30, "green"], ["Speed", "+20%", 20, "blue"]];
  return (<figure aria-label="Monthly score: XP, plus up to 30 percent for accuracy and 20 percent for speed" className="space-y-2">
    <div className="flex h-9 gap-1 overflow-hidden rounded-xl">{parts.map(([name, v, w, t]) => <span key={name} className="grid place-items-center text-xs font-black text-white" style={{ width: `${(w / 150) * 100}%`, background: TONES[t], color: t === "gold" ? "#111" : "#fff" }}>{v}</span>)}</div>
    <figcaption className="flex justify-center gap-4 text-xs font-black">{parts.map(([name, , , t]) => <span key={name} className="inline-flex items-center gap-1.5"><span className="size-3 rounded-full" style={{ background: TONES[t] }} />{name}</span>)}</figcaption>
  </figure>);
}

import Link from "next/link";
import { Icon, type IconName } from "@/components/Icons";

const Tile = ({ href, t, ic, tone }: { href: string; t: string; ic: IconName; tone: string }) => (
  <Link href={href} className="flex flex-col items-center gap-2 rounded-2xl border-2 border-b-4 border-line bg-paper px-2 py-3 text-center active:translate-y-px">
    <span className="grid size-11 place-items-center rounded-2xl" style={{ background: `color-mix(in srgb, ${tone} 16%, var(--color-paper))`, color: tone }}><Icon name={ic} size={24} /></span>
    <span className="text-[13px] font-black leading-tight text-ink">{t}</span></Link>);

/** Shortcuts to the learner's own texts, notes, live rooms and shared links, as a row of icon tiles. */
export function OwnTextLinks({ module: code, cards = false }: { module?: string; cards?: boolean }) {
  const all = code ? `/blitz/mine/all?m=${encodeURIComponent(code)}` : "/blitz/mine";
  return (<div className={`grid gap-3 ${cards ? "grid-cols-1" : "grid-cols-3"}`} role="group" aria-label="Quick actions">
    <Tile href={all} t={cards ? "Quiz from my text or notes" : "My text and notes"} ic="notes" tone="var(--color-info)" />
    {!cards && <Tile href={`/lobby?f=ffa${code ? `&m=${encodeURIComponent(code)}` : ""}`} t="Play live" ic="friends" tone="var(--color-ok)" />}
    {!cards && <Tile href="/blitz/links" t="Shared links" ic="share" tone="var(--color-gold)" />}
  </div>);
}

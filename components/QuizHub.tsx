import Link from "next/link";
import { Icon } from "@/components/Icons";

/** The Quiz tab of the Library: four big tiles that fill the page. */
export function QuizHub() {
  const tile = "flex flex-col rounded-3xl border-2 border-b-4 border-line bg-paper overflow-hidden active:translate-y-px";
  const tiles: { href: string; bg: string; ic: React.ComponentProps<typeof Icon>["name"]; dark?: boolean; k: string; t: string; d: string }[] = [
    { href: "/blitz", bg: "linear-gradient(135deg,#58CC02,#3FA300)", ic: "bolt", k: "Practice", t: "Learn as you go", d: "Pick topics, number and level. Each answer is explained." },
    { href: "/blitz?mode=exam", bg: "linear-gradient(135deg,#FFD84D,#FFC800)", ic: "target", dark: true, k: "Exam", t: "Sit it for real", d: "Timed, random, and nothing explained until the end." },
    { href: "/lobby", bg: "linear-gradient(135deg,#1CB0F6,#1899D6)", ic: "friends", k: "Play with friends", t: "Lobby games", d: "Open a lobby, share the code and compete." },
    { href: "/blitz/mine", bg: "linear-gradient(135deg,#CE82FF,#A560E8)", ic: "notes", k: "Create your own", t: "Quiz from your slides", d: "Upload a PDF, slides or notes, or paste text. Get a quiz and flashcards." },
  ];
  return (<div className="grid grid-cols-2 gap-3" style={{ minHeight: "calc(100dvh - 15rem)", gridAutoRows: "1fr" }}>
    {tiles.map((x) => (<Link key={x.href} href={x.href} className={tile}>
      <div className="relative flex-1 min-h-24 grid place-items-center" style={{ background: x.bg }}><span className={`grid size-16 place-items-center rounded-full ${x.dark ? "bg-black/80" : "bg-white/25"} text-white`}><Icon name={x.ic} size={32} /></span></div>
      <div className="p-3"><div className="text-[11px] font-black uppercase tracking-widest text-muted">{x.k}</div>
        <div className="text-base font-black leading-tight">{x.t}</div>
        <p className="text-xs font-semibold text-muted mt-1 leading-snug">{x.d}</p></div>
    </Link>))}
  </div>);
}

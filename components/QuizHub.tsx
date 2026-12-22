import Link from "next/link";
import { Icon } from "@/components/Icons";

/** The Quiz tab of the Library: practise at your own pace, sit an exam, or play with friends. */
export function QuizHub() {
  const card = "block rounded-3xl border-2 border-b-4 border-line bg-paper overflow-hidden active:translate-y-px";
  const art = (bg: string, children: React.ReactNode) => (<div className="relative h-28 grid place-items-center" style={{ background: bg }}>{children}</div>);
  return (<div className="space-y-4">
    <Link href="/blitz" className={card}>
      {art("linear-gradient(135deg,#58CC02,#3FA300)", <span className="grid size-16 place-items-center rounded-full bg-white/25 text-white"><Icon name="bolt" size={34} /></span>)}
      <div className="p-4"><div className="text-xs font-black uppercase tracking-widest text-muted">Practice mode</div>
        <div className="text-xl font-black leading-tight">Learn as you go</div>
        <p className="text-sm font-semibold text-muted mt-1 leading-snug">Pick your topics, how many questions and the level. Time yourself or not, it is your choice. After every answer you are told why it is right or wrong.</p></div>
    </Link>
    <Link href="/blitz?mode=exam" className={card}>
      {art("linear-gradient(135deg,#FFD84D,#FFC800)", <span className="grid size-16 place-items-center rounded-full bg-black/80 text-white"><Icon name="target" size={32} /></span>)}
      <div className="p-4"><div className="text-xs font-black uppercase tracking-widest text-muted">Exam mode</div>
        <div className="text-xl font-black leading-tight">Sit it like the real thing</div>
        <p className="text-sm font-semibold text-muted mt-1 leading-snug">Every question is timed and nothing is explained until you finish. Pick a course and it starts at once. Random questions, always timed.</p></div>
    </Link>
    <Link href="/lobby" className={card}>
      {art("linear-gradient(135deg,#1CB0F6,#1899D6)", <span className="grid size-16 place-items-center rounded-full bg-white/25 text-white"><Icon name="friends" size={32} /></span>)}
      <div className="p-4"><div className="text-xs font-black uppercase tracking-widest text-muted">Play with friends</div>
        <div className="text-xl font-black leading-tight">Lobby games</div>
        <p className="text-sm font-semibold text-muted mt-1 leading-snug">Open a lobby, share the code and compete on the topics you choose.</p></div>
    </Link>
  </div>);
}

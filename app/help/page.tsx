import Link from "next/link";
import type { ReactNode } from "react";
import { Tiles, Steps, ScoreBar, Glyph } from "@/components/Infographic";

export const metadata = { title: "Help & FAQ" };

const Card = ({ id, title, children }: { id?: string; title: string; children: ReactNode }) => (<section id={id} className="scroll-mt-4 space-y-3 rounded-3xl border-2 border-b-4 border-line p-4"><h2 className="text-xl font-black">{title}</h2>{children}</section>);
const Ask = ({ q, children }: { q: string; children: ReactNode }) => (<details className="rounded-2xl border-2 border-line px-4 py-3"><summary className="cursor-pointer font-black">{q}</summary><p className="pt-2 text-sm font-semibold text-muted">{children}</p></details>);

export default function Help() {
  return (<main id="main" className="mx-auto max-w-xl space-y-4 p-4 pb-10">
    <p><Link href="/" className="inline-block py-2 text-sm font-black uppercase tracking-wide text-muted">Back</Link></p>
    <header className="text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/email/point.png" alt="" className="mx-auto h-24 w-auto object-contain" />
      <h1 className="text-3xl font-black">How it works</h1>
    </header>

    <Card title="Earn XP">
      <Tiles items={[{ icon: "book", tone: "blue", big: "Finish a lesson" }, { icon: "check", tone: "green", big: "Right first time" }, { icon: "flag", tone: "pink", big: "Finish a quiz" }, { icon: "star", tone: "gold", big: "Perfect first try" }, { icon: "trophy", tone: "purple", big: "Finish a unit" }, { icon: "bolt", tone: "blue", big: "Answer fast", small: "up to 3 XP" }]} />
      <p className="text-center text-xs font-bold text-muted">Each is paid once. Retries add nothing. The most in one day is 300 XP. XP is not an exam score.</p>
    </Card>

    <Card title="Keep your streak">
      <ol className="grid grid-cols-7 gap-1" aria-label="Study every day">{["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (<li key={i} className="grid justify-items-center gap-1 text-[11px] font-black text-muted"><span className="grid size-9 place-items-center rounded-full bg-gold text-black"><Glyph name={i === 4 ? "plan" : "check"} size={18} /></span>{d}</li>))}</ol>
      <p className="text-center text-xs font-bold text-muted">One lesson a day, Lagos time. A streak freeze (the shield) covers a missed day.</p>
    </Card>

    <Card id="ranking" title="Weekly league">
      <Steps items={[{ icon: "bolt", text: "Earn XP this week" }, { icon: "target", text: "Reach the XP line" }, { icon: "trophy", text: "Move up a league" }]} />
      <p className="text-center text-xs font-bold text-muted">In higher leagues, too little XP moves you down.</p>
    </Card>

    <Card title="Monthly top 3 only">
      <ScoreBar />
      <p className="text-center text-xs font-bold text-muted">Accuracy and speed count the first time you answer a question. Full boost needs 20 first answers.</p>
      <ol className="grid grid-cols-3 gap-2 text-center">{[["1st", "₦10,000", "#f5b800"], ["2nd", "₦7,000", "#9aa6b5"], ["3rd", "₦5,000", "#d07c34"]].map(([p, c, t]) => (<li key={p} className="rounded-2xl py-2" style={{ background: `color-mix(in srgb, ${t} 24%, transparent)`, borderTop: `5px solid ${t}` }}><span className="block text-lg font-black">{c}</span><span className="block text-[11px] font-black text-muted">{p}, plus plan reward</span></li>))}</ol>
      <Tiles cols={2} items={[{ icon: "bolt", tone: "gold", big: "No broken streak", small: "all month; a streak freeze counts" }, { icon: "calendar", tone: "blue", big: "2 weeks", small: "account age or more" }, { icon: "plan", tone: "green", big: "Paid plan", small: "when the month ends" }, { icon: "eye", tone: "purple", big: "Stay visible", small: "hide on 3 days at most; a 4th day rules you out" }]} />
    </Card>

    <h2 className="pt-2 text-xl font-black">Questions</h2>
    <Ask q="Why can't I open a lesson?">Some lessons unlock after an earlier one. You also need to be enrolled in the course. You do not need a class; a class only adds a class leaderboard.</Ask>
    <Ask q="Can I get a refund?">Only if you were charged twice, did not receive what you paid for, or were charged after switching automatic renewal off. See the Terms, and tell us within 7 days.</Ask>
    <Ask q="How do I contact you?">Open Settings, then Feedback.</Ask>
    <Ask q="I think a question is wrong">Use &ldquo;Flag this question&rdquo; after you answer. A moderator will review it.</Ask>
  </main>);
}

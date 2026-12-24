import Link from "next/link";

/** The Quiz tab of the Library: four big tiles that fill the page. */
export function QuizHub() {
  const tile = "flex flex-col rounded-3xl border-2 border-b-4 border-line bg-paper overflow-hidden active:translate-y-px";
  const tiles = [
    { href: "/blitz", bg: "linear-gradient(135deg,#6FD916,#3FA300)", art: "practice", k: "Practice", t: "Learn as you go", d: "Pick topics, number and level. Each answer is explained." },
    { href: "/blitz?mode=exam", bg: "linear-gradient(135deg,#FFD84D,#FFAE00)", art: "exam", k: "Exam", t: "Sit it for real", d: "Timed, random, and nothing explained until the end." },
    { href: "/lobby", bg: "linear-gradient(135deg,#FF86B8,#FF4B91)", art: "friends", k: "Play with friends", t: "Lobby games", d: "Open a lobby, share the code and compete." },
    { href: "/blitz/mine", bg: "linear-gradient(135deg,#3DDBC4,#0FA897)", art: "own", k: "Create your own", t: "Quiz from your slides", d: "Upload a PDF, slides or notes, or paste text. Get a quiz and flashcards." },
  ];
  return (<div className="grid grid-cols-2 gap-3" style={{ minHeight: "calc(100dvh - 15rem)", gridAutoRows: "1fr" }}>
    {tiles.map((x) => (<Link key={x.href} href={x.href} className={tile}>
      <div className="relative flex-1 min-h-28 overflow-hidden" style={{ background: x.bg }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/quiz/${x.art}.webp`} decoding="sync" fetchPriority="high" alt="" aria-hidden className="absolute -right-[18%] -bottom-[14%] w-[95%] -rotate-12 opacity-20 pointer-events-none" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/quiz/${x.art}.webp`} decoding="sync" fetchPriority="high" alt="" className="absolute inset-0 m-auto size-[82%] object-contain drop-shadow-lg" />
      </div>
      <div className="p-3"><div className="text-[11px] font-black uppercase tracking-widest text-muted">{x.k}</div>
        <div className="text-base font-black leading-tight">{x.t}</div>
        <p className="text-xs font-semibold text-muted mt-1 leading-snug">{x.d}</p></div>
    </Link>))}
  </div>);
}

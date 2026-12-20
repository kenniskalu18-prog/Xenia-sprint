import Link from "next/link";

const Card = ({ href, t, s }: { href: string; t: string; s: string }) => (
  <Link href={href} className="flex items-center gap-3 rounded-2xl border-2 border-line px-4 py-3 font-black"><span className="flex-1 min-w-0">{t}<span className="block text-xs font-bold text-muted">{s}</span></span><span aria-hidden>›</span></Link>);

/** Shortcuts to the learner's own texts, notes and shared links. Shown on every Blitz and flashcard screen. */
export function OwnTextLinks({ module: code, cards = false }: { module?: string; cards?: boolean }) {
  const all = code ? `/blitz/mine/all?m=${encodeURIComponent(code)}` : "/blitz/mine";
  return (<div className="space-y-2">
    <Card href={all} t={code ? `Quiz me on my own ${code} texts and notes` : "Quiz me on my own text or notes"} s={cards ? "Flashcards and Blitz from what you pasted or wrote" : "Paste text, get a Blitz and flashcards, and share them"} />
    {!cards && <Card href={`/lobby?f=ffa${code ? `&m=${encodeURIComponent(code)}` : ""}`} t="Play live with friends" s="Make a room, share the code and answer the same questions together" />}
    {!cards && <Card href="/blitz/links" t="My shared links" s="See who tried the Blitz you sent and how they did" />}
  </div>);
}

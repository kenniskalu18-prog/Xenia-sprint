import Link from "next/link";
import { Icon } from "@/components/Icons";

/** Three round buttons beside the module title: library, flashcards, blitz. */
export function Fabs({ code }: { code: string }) {
  const c = encodeURIComponent(code);
  return (<div className="mod-fabs">
    <Link href={`/library/${c}`} aria-label="Library: slides and videos" className="mod-fab" style={{ background: "linear-gradient(135deg,#1cb0f6,#1899d6)", boxShadow: "0 4px 0 #1480b3" }}><Icon name="library" size={24} /></Link>
    <Link href={`/flashcards?m=${c}`} aria-label="Flashcards" className="mod-fab" style={{ background: "linear-gradient(135deg,#ff9600,#ff7a00)", boxShadow: "0 4px 0 #c76200" }}><Icon name="cards" size={24} /></Link>
    <Link href={`/blitz/${c}`} aria-label="Blitz: quick quiz" className="mod-fab" style={{ background: "linear-gradient(135deg,#ffd900,#ffb800)", boxShadow: "0 4px 0 #c99100", color: "#7a4b00" }}><Icon name="bolt" size={24} /></Link>
  </div>);
}

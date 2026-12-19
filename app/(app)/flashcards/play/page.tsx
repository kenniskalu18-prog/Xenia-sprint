import { StudySound } from "@/components/StudySound";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { Flashcards, type Card } from "@/components/Sections";

const UUID = /^[0-9a-f-]{36}$/i;
type SP = { l?: string; ty?: string; n?: string; o?: string; m?: string };

export default async function FlashPlay({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const { sb } = await requireUser();
  const ids = (sp.l ?? "").split(",").filter((x) => UUID.test(x)).slice(0, 200);
  const ty = ["mixed", "images", "text"].includes(sp.ty ?? "") ? sp.ty! : "mixed";
  const o = sp.o === "map" ? "map" : "random";
  const n = Math.max(1, Math.min(200, Number(sp.n) || 30));
  const { data, error } = ids.length ? await sb.rpc("flash_deck", { p_lessons: ids, p_type: ty, p_n: n, p_order: o }) : { data: [], error: null };
  const cards = (data as Card[] | null) ?? [];
  const back = `/flashcards${sp.m ? `?m=${encodeURIComponent(sp.m.split(",")[0])}` : ""}`;
  return (<div className="space-y-4">
    <div className="flex items-center justify-between"><Link href={back} className="text-sm font-black text-info">‹ Back to Flashcards</Link><StudySound /></div>
    {cards.length === 0 ? <p className="text-muted font-bold">{error ? "The deck could not load. Go back and try again." : "No cards match those choices."}</p> : <Flashcards key={cards.map((c) => c.id).join()} cards={cards} />}
  </div>);
}

import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { TextSetRunner } from "@/components/TextSetRunner";
import type { GenQ, GenCard } from "@/lib/textQuiz";

export const metadata = { title: "My Blitz" };
export const dynamic = "force-dynamic";
/** One of the learner's own sets, or id "all" to practise every question they have made (optionally for one module with ?m=CODE). */
export default async function MySet({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ m?: string }> }) {
  const { id } = await params; const { m } = await searchParams;
  const { sb, user } = await requireUser();
  if (id === "all") {
    let q = sb.from("text_sets").select("qs,cards").eq("owner", user.id); if (m) q = q.eq("module_code", m);
    const { data } = await q;
    const qs: GenQ[] = []; const cards: GenCard[] = [];
    (data ?? []).forEach((s, si) => { for (const x of (s.qs as GenQ[])) { const k = `${si}-${x.id}`; qs.push({ ...x, id: k, options: x.options.map((o) => ({ ...o, id: `${si}-${o.id}` })), ok: `${si}-${x.ok}` }); } cards.push(...(s.cards as GenCard[])); });
    return <TextSetRunner setId={null} title={m ? `All my ${m} questions` : "All my questions"} qs={qs.sort(() => Math.random() - 0.5)} cards={cards} mine back="/blitz/mine" />;
  }
  const { data: s } = await sb.from("text_sets").select("id,title,qs,cards,share_code").eq("id", id).eq("owner", user.id).maybeSingle();
  if (!s) notFound();
  return <TextSetRunner setId={s.id} title={s.title} qs={s.qs as GenQ[]} cards={s.cards as GenCard[]} mine initialCode={s.share_code} back="/blitz/mine" />;
}

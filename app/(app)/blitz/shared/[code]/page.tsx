import Link from "next/link";
import { requireUser } from "@/lib/session";
import { TextSetRunner } from "@/components/TextSetRunner";
import { Bee } from "@/components/Bee";
import type { GenQ, GenCard } from "@/lib/textQuiz";

export const metadata = { title: "Shared Blitz" };
export const dynamic = "force-dynamic";
export default async function Shared({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const { sb } = await requireUser();
  const { data } = await sb.rpc("text_set_open", { p_code: code });
  const d = data as { ok: boolean; id: string; title: string; by: string | null; qs: GenQ[]; cards: GenCard[]; mine: boolean } | null;
  if (!d?.ok) return (<div className="max-w-xl mx-auto text-center space-y-3 py-10"><Bee pose="encourage" size={130} /><h1 className="text-2xl">Link not found</h1><p className="font-semibold text-muted">The owner may have removed it, or the code is wrong.</p><Link href="/blitz" className="btn btn-theme inline-flex">Back to Blitz</Link></div>);
  return <TextSetRunner setId={d.id} title={d.title} qs={d.qs} cards={d.cards} by={d.by} mine={d.mine} code={code} back="/blitz" />;
}

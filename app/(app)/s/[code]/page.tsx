import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";
/** Short share link: sends the visitor to the shared Blitz or flashcards. */
export default async function Short({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const { sb } = await requireUser();
  const { data } = await sb.rpc("share_link_open", { p_code: code });
  const r = data as { ok: boolean; path?: string; by?: string; mine?: boolean } | null;
  if (r?.ok && r.path) redirect(`${r.path}${r.path.includes("?") ? "&" : "?"}sc=${encodeURIComponent(code.toUpperCase())}${r.mine ? "" : `&by=${encodeURIComponent(r.by ?? "")}`}`);
  return (<div className="max-w-xl mx-auto text-center space-y-3 py-10"><h1 className="text-2xl">Link not found</h1><p className="font-semibold text-muted">This link is wrong or has been removed.</p><Link href="/blitz" className="btn btn-theme">Go to Blitz</Link></div>);
}

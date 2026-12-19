import { requireUser } from "@/lib/session";
import { NotesApp } from "@/components/NotesApp";
export const metadata = { title: "Notes" };
export const dynamic = "force-dynamic";
export default async function NotesPage({ searchParams }: { searchParams: Promise<{ n?: string }> }) {
  const { sb } = await requireUser(); const sp = await searchParams;
  const { data } = await sb.from("modules").select("code").order("code");
  const modules = [...new Set((data ?? []).map((m) => m.code as string).filter(Boolean))];
  return <NotesApp modules={modules} openNote={sp.n} />;
}

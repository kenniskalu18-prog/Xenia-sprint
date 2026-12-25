import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { BackButton } from "@/components/BackButton";

const OPEN_BOOK = /^https:\/\/openstax\.org\/books\/[a-z0-9-]{3,80}\/pages\/[a-z0-9-]{3,120}$/;

/** A free textbook chapter shown inside the app. It is OpenStax's own page in a frame: nothing is copied or stored here. */
export default async function Read({ searchParams }: { searchParams: Promise<{ u?: string; b?: string }> }) {
  await requireUser();
  const { u, b } = await searchParams;
  if (!u || !OPEN_BOOK.test(u)) redirect("/library");
  const back = b && /^\/(?!\/)[A-Za-z0-9%_\-\/?=&. +]{1,300}$/.test(b) && !b.startsWith("/read") ? encodeURI(b) : "/library";
  return (<div className="space-y-3">
    <div className="flex items-center gap-3"><BackButton fallback={back} /><h1 className="min-w-0 flex-1 text-xl font-black">Free textbook</h1>
      <a href={u} target="_blank" rel="noopener noreferrer" className="rounded-xl border-2 border-line px-3 py-2 text-xs font-black text-info">Open in browser</a></div>
    <iframe src={u} title="Free textbook chapter" className="w-full rounded-2xl border-2 border-line bg-white" style={{ height: "calc(100dvh - 190px)" }} sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms" />
    <p className="text-center text-xs font-semibold text-muted">Access for free at openstax.org. CC BY-NC-SA 4.0.</p>
  </div>);
}

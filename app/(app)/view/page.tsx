import { VideoFrame } from "@/components/VideoFrame";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { BackButton } from "@/components/BackButton";
import { RetryButton } from "@/components/RetryButton";
import { PdfReader } from "@/components/PdfReader";

export const metadata = { title: "Study" };
const ID = /^[A-Za-z0-9_-]{6,80}$/;

/** In-app viewer: slides, textbooks and videos open here, so learners never see a file name or leave the app. */
export default async function View({ searchParams }: { searchParams: Promise<{ k?: string; id?: string; p?: string; b?: string; x?: string; n?: string; r?: string }> }) {
  const { sb } = await requireUser();
  const { k, id, p, b, x, n, r } = await searchParams;
  const extract = x && /^[A-Za-z0-9 ,'-]{3,120}$/.test(x) ? { words: x.split(",").map((w) => w.trim()).filter(Boolean).slice(0, 6), name: (n ?? "the textbook").replace(/[^A-Za-z0-9 ,.'&-]/g, "").slice(0, 80), pages: /^\d{1,4}-\d{1,4}$/.test(r ?? "") ? (r as string).split("-").map(Number) as [number, number] : undefined } : undefined;
  const back = b && /^\/(?!\/)[A-Za-z0-9%_\-\/?=&. +]{1,300}$/.test(b) && !b.startsWith("/view") ? encodeURI(b) : "/library";
  if (!id || !ID.test(id) || !["slides", "textbook", "video"].includes(k ?? "")) redirect("/library");
  const page = p && /^\d{1,4}$/.test(p) ? p : null;
  const { data: hp } = k === "video" ? { data: [] } : await sb.from("library_hidden_pages").select("page").eq("drive_id", id);
  const hidden = (hp ?? []).map((x) => x.page as number);
  const label = k === "video" ? "Video" : k === "textbook" ? "Textbook" : "Slides";
  return (<div className="space-y-3">
    <div className="flex items-center gap-3"><BackButton fallback={back} /><h1 className="text-xl font-black">{label}{page ? ` · page ${page}` : ""}</h1></div>
    {k === "video"
      ? <VideoFrame id={id} title="Video" />
      : <PdfReader id={id} extract={extract} start={page ? Number(page) : undefined} hidden={hidden} label={label} fallback={
        <div className="rounded-2xl border-2 border-line bg-snow p-6 text-center space-y-3">
          <p className="font-black text-lg">This file is not available yet</p>
          <p className="text-sm text-muted">Please try again later.</p>
          <RetryButton />
        </div>} />}
  </div>);
}

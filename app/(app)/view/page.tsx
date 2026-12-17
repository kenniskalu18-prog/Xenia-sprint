import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { BackButton } from "@/components/BackButton";
import { RetryButton } from "@/components/RetryButton";
import { PdfReader } from "@/components/PdfReader";

export const metadata = { title: "Study" };
const ID = /^[A-Za-z0-9_-]{6,80}$/;

/** In-app viewer: slides, textbooks and videos open here, so learners never see a file name or leave the app. */
export default async function View({ searchParams }: { searchParams: Promise<{ k?: string; id?: string; p?: string; b?: string }> }) {
  const { sb } = await requireUser();
  const { k, id, p, b } = await searchParams;
  const back = b && /^\/(?!\/)[A-Za-z0-9%_\-\/?=&.]{1,300}$/.test(b) && !b.startsWith("/view") ? b : "/library";
  if (!id || !ID.test(id) || !["slides", "textbook", "video"].includes(k ?? "")) redirect("/library");
  const page = p && /^\d{1,4}$/.test(p) ? p : null;
  const { data: hp } = k === "video" ? { data: [] } : await sb.from("library_hidden_pages").select("page").eq("drive_id", id);
  const hidden = (hp ?? []).map((x) => x.page as number);
  const label = k === "video" ? "Video" : k === "textbook" ? "Textbook" : "Slides";
  return (<div className="space-y-3">
    <div className="flex items-center gap-3"><BackButton fallback={back} /><h1 className="text-xl font-black">{label}{page ? ` · page ${page}` : ""}</h1></div>
    {k === "video"
      ? <div className="sec-vid"><iframe src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`} title="Video" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen /></div>
      : <PdfReader id={id} start={page ? Number(page) : undefined} hidden={hidden} label={label} fallback={
        <div className="rounded-2xl border-2 border-line bg-snow p-6 text-center space-y-3">
          <p className="font-black text-lg">This file is not available yet</p>
          <p className="text-sm text-muted">Please try again later.</p>
          <RetryButton />
        </div>} />}
  </div>);
}

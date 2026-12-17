import { VideoFrame } from "@/components/VideoFrame";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { BackButton } from "@/components/BackButton";
import { RetryButton } from "@/components/RetryButton";
import { PdfReader } from "@/components/PdfReader";
import Link from "next/link";
import { VideoActions, VideoComments, type VComment } from "@/components/VideoMeta";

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
  if (k === "video") return <VideoWatch id={id} back={back} sb={sb} />;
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

type Sb = Awaited<ReturnType<typeof requireUser>>["sb"];
/** A video page laid out like a video site: player, details, actions, comments, then more videos to watch. */
async function VideoWatch({ id, back, sb }: { id: string; back: string; sb: Sb }) {
  const [{ data: me }, { data: stats }, { data: cm }, { data: sec }] = await Promise.all([
    sb.from("library_items").select("title,channel,topic,module_code,blurb,sort").eq("kind", "video").eq("drive_id", id).limit(1),
    sb.rpc("video_stats", { p_video: id }),
    sb.rpc("video_comment_list", { p_video: id }),
    sb.from("lesson_sections").select("lesson_id,title,videos").contains("videos", JSON.stringify([{ id }])).limit(1),
  ]);
  const v = me?.[0];
  const fromSec = ((sec?.[0]?.videos as { id: string; title: string; channel?: string }[] | undefined) ?? []).find((x) => x.id === id);
  const title = v?.title ?? fromSec?.title ?? "Video";
  const channel = (v?.channel as string | undefined) ?? fromSec?.channel ?? null;
  const lessonId = (sec?.[0]?.lesson_id as string | undefined) ?? null;
  const { data: lesson } = lessonId ? await sb.from("lessons").select("title").eq("id", lessonId).single() : { data: null };
  const module = v?.module_code as string | undefined;
  const { data: more } = module ? await sb.from("library_items").select("drive_id,title,channel,sort").eq("kind", "video").eq("module_code", module).order("sort").limit(200) : { data: [] };
  const list = (more ?? []).filter((x) => x.drive_id !== id);
  const at = (more ?? []).findIndex((x) => x.drive_id === id);
  const next = at >= 0 ? [...(more ?? []).slice(at + 1), ...(more ?? []).slice(0, at)] : list;
  const st = (stats ?? { likes: 0, liked: false, comments: 0 }) as { likes: number; liked: boolean; comments: number };
  const desc = (v?.blurb as string | null) ?? `A class video for ${lesson?.title ? `the lesson “${lesson.title}”` : v?.topic ? `“${v.topic}”` : "this module"}${module ? ` in ${module}` : ""}. Watch it, then use the lesson notes, flashcards and practice questions to check what stayed.`;
  return (<div className="space-y-4">
    <div className="flex items-center gap-3"><BackButton fallback={back} /><h1 className="text-xl font-black">Video</h1></div>
    <VideoFrame id={id} title={title} />
    <div className="space-y-1"><h2 className="text-xl font-black leading-snug">{title}</h2>
      <p className="text-sm font-bold text-muted">{[channel, module, lesson?.title].filter(Boolean).join(" · ")}</p></div>
    <VideoActions videoId={id} likes={st.likes} liked={st.liked} lessonId={lessonId} />
    <details className="rounded-2xl bg-snow p-3"><summary className="font-black cursor-pointer">Description</summary><p className="mt-2 text-sm font-semibold whitespace-pre-wrap">{desc}</p></details>
    <VideoComments videoId={id} initial={((cm ?? []) as VComment[])} />
    {next.length > 0 && <section className="space-y-3"><h2 className="text-lg font-black">More videos</h2>
      <ul className="space-y-3">{next.slice(0, 40).map((x) => (<li key={x.drive_id as string}><Link href={`/view?k=video&id=${x.drive_id}&b=${encodeURIComponent(back)}`} className="flex gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`https://i.ytimg.com/vi/${x.drive_id}/mqdefault.jpg`} alt="" width={168} height={94} loading="lazy" className="w-[168px] h-[94px] shrink-0 rounded-xl bg-snow object-cover" />
        <span className="min-w-0"><span className="block font-black leading-snug line-clamp-2">{x.title as string}</span><span className="block text-xs font-bold text-muted mt-1">{(x.channel as string) ?? module}</span></span></Link></li>))}</ul></section>}
  </div>);
}

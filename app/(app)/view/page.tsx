import { VideoFrame } from "@/components/VideoFrame";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { BackButton } from "@/components/BackButton";
import { RetryButton } from "@/components/RetryButton";
import { PdfReader } from "@/components/PdfReader";
import { VideoRecs } from "@/components/VideoRecs";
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
/** A video page laid out like a video site: player, title, actions, description, comments, then related videos. */
async function VideoWatch({ id, back, sb }: { id: string; back: string; sb: Sb }) {
  const [{ data: me }, { data: stats }, { data: cm }, { data: sec }, { data: all }] = await Promise.all([
    sb.from("library_items").select("title,channel,topic,module_code,blurb,sort").eq("kind", "video").eq("drive_id", id).limit(1),
    sb.rpc("video_stats", { p_video: id }),
    sb.rpc("video_comment_list", { p_video: id }),
    sb.from("lesson_sections").select("lesson_id,videos").contains("videos", JSON.stringify([{ id }])).limit(1),
    sb.from("library_items").select("drive_id,title,channel,topic,module_code,sort").eq("kind", "video").limit(400),
  ]);
  const v = me?.[0];
  const fromSec = ((sec?.[0]?.videos as { id: string; title: string; channel?: string }[] | undefined) ?? []).find((x) => x.id === id);
  const title = v?.title ?? fromSec?.title ?? "Video";
  const channel = (v?.channel as string | undefined) ?? fromSec?.channel ?? null;
  const lessonId = (sec?.[0]?.lesson_id as string | undefined) ?? null;
  const { data: lesson } = lessonId ? await sb.from("lessons").select("title").eq("id", lessonId).single() : { data: null };
  const module = v?.module_code as string | undefined;
  // Related first: same topic, then the same module by nearness in the course, then the rest of the same subject, then everything else.
  const subj = module?.slice(0, 3);
  const rank = (x: { topic: string | null; module_code: string | null; sort: number | null }) =>
    x.module_code === module && x.topic === v?.topic ? 0 : x.module_code === module ? 1000 + Math.abs((x.sort ?? 0) - (v?.sort ?? 0)) : x.module_code?.slice(0, 3) === subj ? 100000 : 200000;
  const recs = (all ?? []).filter((x) => x.drive_id !== id).sort((a, b) => rank(a) - rank(b)).map((x) => ({ id: x.drive_id as string, title: x.title as string, channel: (x.channel as string | null) ?? null, tag: (x.module_code as string) ?? "" }));
  const st = (stats ?? { likes: 0, liked: false, comments: 0 }) as { likes: number; liked: boolean; comments: number };
  const desc = (v?.blurb as string | null) ?? `A class video for ${lesson?.title ? `the lesson “${lesson.title}”` : v?.topic ? `“${v.topic}”` : "this module"}${module ? ` in ${module}` : ""}. Watch it, then use the lesson notes, flashcards and practice questions to check what stayed.`;
  return (<div className="md:grid md:grid-cols-[minmax(0,1fr)_340px] md:gap-6 md:items-start">
    <div className="space-y-3 min-w-0">
      <div className="-mx-4 -mt-4 md:mx-0 md:mt-0">
        <div className="flex items-center h-11 px-2 md:px-0"><BackButton fallback={back} /></div>
        <VideoFrame key={id} id={id} title={title} flat />
      </div>
      <h1 className="text-lg font-bold leading-snug">{title}</h1>
      <details className="rounded-xl bg-neutral-100 px-3 py-2.5">
        <summary className="cursor-pointer list-none text-sm"><span className="font-bold">{st.likes} {st.likes === 1 ? "like" : "likes"}</span><span className="text-neutral-500"> · {[channel, module].filter(Boolean).join(" · ")}</span><span className="block text-neutral-700 line-clamp-1 mt-0.5">{desc} <b>…more</b></span></summary>
        <p className="mt-2 text-sm whitespace-pre-wrap">{desc}</p>{lesson?.title && <p className="mt-2 text-sm text-neutral-600">Lesson: {lesson.title}</p>}
      </details>
      <VideoActions videoId={id} likes={st.likes} liked={st.liked} lessonId={null} />
      <VideoComments videoId={id} initial={((cm ?? []) as VComment[])} />
    </div>
    <div className="mt-6 md:mt-0 min-w-0">{recs.length > 0 && <VideoRecs key={id} items={recs} back={back} />}</div>
  </div>);
}

import { textbookLocked, textbooksHidden } from "@/lib/textbookLock";
import Link from "next/link";
import { Padlock } from "@/components/Padlock";
import { isFreeNote } from "@/lib/freeNotes";
import { StudySound } from "@/components/StudySound";
import { VideoDesc } from "@/components/VideoDesc";
import { VideoFrame } from "@/components/VideoFrame";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { BackButton } from "@/components/BackButton";
import { RetryButton } from "@/components/RetryButton";
import { PdfReader } from "@/components/PdfReader";
import { SwipeDocs } from "@/components/SwipeDocs";
import { VideoRecs } from "@/components/VideoRecs";
import { VideoSearch, type VItem } from "@/components/VideoSearch";

export const metadata = { title: "Study" };
const ID = /^[A-Za-z0-9_-]{6,80}$/;

/** In-app viewer: slides, textbooks and videos open here, so learners never see a file name or leave the app. */
export default async function View({ searchParams }: { searchParams: Promise<{ a?: string; k?: string; id?: string; p?: string; b?: string; x?: string; n?: string; r?: string }> }) {
  const { sb } = await requireUser();
  const { a, k, id, p, b, x, n, r } = await searchParams;
  const extract = x && /^[A-Za-z0-9 ,'-]{3,120}$/.test(x) ? { words: x.split(",").map((w) => w.trim()).filter(Boolean).slice(0, 6), name: (n ?? "the textbook").replace(/[^A-Za-z0-9 ,.'&-]/g, "").slice(0, 80), pages: /^\d{1,4}-\d{1,4}$/.test(r ?? "") ? (r as string).split("-").map(Number) as [number, number] : undefined } : undefined;
  const back = b && /^\/(?!\/)[A-Za-z0-9%_\-\/?=&. +]{1,300}$/.test(b) && !b.startsWith("/view") ? encodeURI(b) : "/library";
  if (!id || !ID.test(id) || !["slides", "textbook", "video"].includes(k ?? "")) redirect("/library");
  // Locked textbooks: no book, no extract from one.
  if (((k === "textbook" || x) && (await textbooksHidden(sb))) || (k !== "video" && (await textbookLocked(sb, id)))) redirect("/library");
  const { data: access } = await sb.rpc("has_access");
  // In free mode: the first slide and first video of each module, on their own, with no list of what else there is.
  if (access === false) {
    if (k === "textbook" || x || !(k === "video" ? ((await sb.rpc("free_open_ids")).data as string[] | null)?.includes(id) : isFreeNote(id))) redirect("/plans");
    return (<div className="space-y-3">
      <div className="flex items-center gap-3 pb-1"><BackButton fallback={back} /><h1 className="text-2xl font-black">{k === "video" ? "Video" : "Handwritten notes"}</h1></div>
      {k === "video" ? <VideoFrame id={id} title="Video" mask /> : <PdfReader id={id} extract={undefined} hidden={[]} label="Notes" fallback={<p className="rounded-2xl border-2 border-line bg-snow p-6 text-center font-black">This file is not available yet</p>} />}
      {k !== "video" && <Link data-noplay href="/plans" className="flex items-center justify-between gap-3 rounded-2xl border-2 border-gold bg-gold-soft px-3 py-3"><span className="flex items-center gap-2 text-sm font-black"><Padlock s={18} />The rest of these notes is locked</span><span className="rounded-xl bg-gold px-3 py-1 text-xs font-black text-black">SEE PLANS</span></Link>}
    </div>);
  }
  const page = p && /^\d{1,4}$/.test(p) ? p : null;
  const { data: hp } = k === "video" ? { data: [] } : await sb.from("library_hidden_pages").select("page").eq("drive_id", id);
  const hidden = (hp ?? []).map((x) => x.page as number);
  const label = k === "video" ? "Video" : k === "textbook" ? "Textbook" : "Slides";
  if (k === "video") return <VideoWatch id={id} back={back} sb={sb} autoplay={a === "1"} />;
  // Neighbours in the same folder (same module and kind), in library order, so a swipe moves to the next file.
  let prevHref: string | null = null, nextHref: string | null = null, prevTitle = "", nextTitle = ""; let docTitle = extract?.name ?? "";
  if (!extract) {
    const { data: cur } = await sb.from("library_items").select("module_code,title").eq("kind", k as string).eq("drive_id", id).limit(1);
    const mc = cur?.[0]?.module_code as string | undefined; docTitle = (cur?.[0]?.title as string | undefined) ?? "";
    if (mc) {
      const { data: sib } = await sb.from("library_items").select("drive_id,sort,title").eq("kind", k as string).eq("module_code", mc).order("sort", { ascending: true }).order("title", { ascending: true }).limit(300);
      const ids = Array.from(new Set((sib ?? []).map((x) => x.drive_id as string)));
      const at = ids.indexOf(id);
      const link = (d: string) => `/view?k=${k}&id=${encodeURIComponent(d)}&b=${encodeURIComponent(back)}`;
      const titleOf = (d: string) => ((sib ?? []).find((x) => x.drive_id === d)?.title as string | undefined) ?? "";
      if (at > 0) { prevHref = link(ids[at - 1]); prevTitle = titleOf(ids[at - 1]); }
      if (at >= 0 && at < ids.length - 1) { nextHref = link(ids[at + 1]); nextTitle = titleOf(ids[at + 1]); }
    }
  }
  return (<SwipeDocs key={id} prev={prevHref} next={nextHref} prevTitle={prevTitle} nextTitle={nextTitle}><div className="space-y-3">
    <div className="flex items-center gap-3 pb-1"><BackButton fallback={back} /><h1 className="text-2xl font-black leading-tight line-clamp-2 min-w-0">{docTitle || label}</h1></div>
    {k === "video"
      ? <VideoFrame id={id} title="Video" />
      : <PdfReader id={id} extract={extract} start={page ? Number(page) : undefined} hidden={hidden} label={label} fallback={
        <div className="rounded-2xl border-2 border-line bg-snow p-6 text-center space-y-3">
          <p className="font-black text-lg">This file is not available yet</p>
          <p className="text-sm text-muted">Please try again later.</p>
          <RetryButton />
        </div>} />}
  </div></SwipeDocs>);
}

type Sb = Awaited<ReturnType<typeof requireUser>>["sb"];
/** A video page laid out like a video site: player, title, actions, description, comments, then related videos. */
async function VideoWatch({ id, back, sb, autoplay }: { id: string; back: string; sb: Sb; autoplay: boolean }) {
  const [{ data: me }, { data: sec }] = await Promise.all([
    sb.from("library_items").select("title,channel,topic,module_code,blurb,sort").eq("kind", "video").eq("drive_id", id).limit(1),
    sb.from("lesson_sections").select("lesson_id,videos").contains("videos", JSON.stringify([{ id }])).limit(1),
  ]);
  const v = me?.[0];
  const fromSec = ((sec?.[0]?.videos as { id: string; title: string; channel?: string }[] | undefined) ?? []).find((x) => x.id === id);
  const title = v?.title ?? fromSec?.title ?? "Video";
  const channel = (v?.channel as string | undefined) ?? fromSec?.channel ?? null;
  const lessonId = (sec?.[0]?.lesson_id as string | undefined) ?? null;
  const { data: lesson } = lessonId ? await sb.from("lessons").select("title,position,module_id").eq("id", lessonId).single() : { data: null };
  const { data: mrow } = lesson?.module_id ? await sb.from("modules").select("code").eq("id", lesson.module_id).single() : { data: null };
  const module = (v?.module_code as string | undefined) || (mrow?.code as string | undefined);
  // Related videos come only from the same course part (ANA 201a and 201b count as one), nearest lesson first. Never other subjects.
  const fam = (c?: string | null) => (c ?? "").replace(/^(\w+ \d+)[ab]$/, "$1");
  const myFam = fam(module);
  const [{ data: lv }, { data: lib }] = myFam ? await Promise.all([
    sb.from("lesson_sections").select("videos,lessons!inner(position,modules!inner(code))").limit(1000),
    sb.from("library_items").select("drive_id,title,channel,topic,module_code,sort").eq("kind", "video").limit(400),
  ]) : [{ data: [] }, { data: [] }];
  const pool = new Map<string, { id: string; title: string; channel: string | null; tag: string; pos: number; topic: string | null }>();
  for (const s2 of (lv ?? []) as unknown as { videos: { id: string; title: string; channel?: string }[]; lessons: { position: number; modules: { code: string } } }[]) {
    if (fam(s2.lessons?.modules?.code) !== myFam) continue;
    for (const x of s2.videos ?? []) if (x.id !== id && !pool.has(x.id)) pool.set(x.id, { id: x.id, title: x.title, channel: x.channel ?? null, tag: s2.lessons.modules.code, pos: s2.lessons.position, topic: null });
  }
  for (const x of lib ?? []) if (fam(x.module_code as string) === myFam && x.drive_id !== id && !pool.has(x.drive_id as string)) pool.set(x.drive_id as string, { id: x.drive_id as string, title: x.title as string, channel: (x.channel as string | null) ?? null, tag: x.module_code as string, pos: (x.sort as number) ?? 0, topic: (x.topic as string) ?? null });
  // Same order as the library: by lesson, and within a lesson basics first. Recommendations are the videos that follow this one, then the earlier ones.
  const vlevel = (t: string) => /intro|overview|basics?|what is|terminology|general|fundamental|start here|orientation/i.test(t) ? 0 : /bones?|osteology|skeleton|surface anatomy|muscles?|joints?|compartment/i.test(t) ? 1 : /nerves?|plexus|arter|vein|vessel|lymph|supply|innervation|blood/i.test(t) ? 2 : /clinical|injur|fracture|palsy|syndrome|dislocation|lesion|case|approach/i.test(t) ? 3 : /revision|review|mcq|quiz|mock|recap|summary|high.?yield|past /i.test(t) ? 4 : 1.5;
  const here = { id, title, channel, tag: module ?? "", pos: (lesson?.position as number | undefined) ?? (v?.sort as number | undefined) ?? 0, topic: null as string | null };
  const ordered = [here, ...pool.values()].sort((a, b) => a.pos - b.pos || vlevel(a.title) - vlevel(b.title) || a.title.localeCompare(b.title));
  const at = ordered.findIndex((x) => x.id === id);
  const recs = [...ordered.slice(at + 1), ...ordered.slice(0, at)];
  const prevId = at > 0 ? ordered[at - 1].id : null, nextId = at >= 0 && at < ordered.length - 1 ? ordered[at + 1].id : null;
  // Search pool: every video in the app, with its lesson, topic and description words.
  const [{ data: allSec }, { data: allLib }] = await Promise.all([
    sb.from("lesson_sections").select("title,videos,lessons!inner(title,modules!inner(code))").limit(1500),
    sb.from("library_items").select("drive_id,title,channel,topic,module_code,blurb,keywords").eq("kind", "video").limit(600),
  ]);
  const sp = new Map<string, VItem>();
  for (const s2 of (allSec ?? []) as unknown as { title: string; videos: { id: string; title: string; channel?: string }[]; lessons: { title: string; modules: { code: string } } }[])
    for (const x of s2.videos ?? []) { const e = sp.get(x.id); const extra = `${s2.lessons?.title ?? ""} ${s2.title ?? ""}`; if (e) { if (!e.text.includes(extra)) e.text += ` ${extra}`; } else sp.set(x.id, { id: x.id, title: x.title, channel: x.channel ?? null, tag: s2.lessons?.modules?.code ?? "", text: `${x.title} ${x.channel ?? ""} ${s2.lessons?.modules?.code ?? ""} ${extra}` }); }
  for (const x of allLib ?? []) { const e = sp.get(x.drive_id as string); const extra = `${x.topic ?? ""} ${x.blurb ?? ""} ${(x.keywords as string[] | string | null) ?? ""}`; if (e) e.text += ` ${extra}`; else sp.set(x.drive_id as string, { id: x.drive_id as string, title: x.title as string, channel: (x.channel as string | null) ?? null, tag: (x.module_code as string) ?? "", text: `${x.title} ${x.channel ?? ""} ${x.module_code ?? ""} ${extra}` }); }
  const searchItems = [...sp.values()];
  const desc = (v?.blurb as string | null) ?? `A class video for ${lesson?.title ? `the lesson “${lesson.title}”` : v?.topic ? `“${v.topic}”` : "this module"}${module ? ` in ${module}` : ""}. Watch it, then use the lesson notes, flashcards and practice questions to check what stayed.`;
  return (<div data-swipe-page className="md:grid md:grid-cols-[minmax(0,1fr)_340px] md:gap-6 md:items-start min-h-dvh" style={{ background: "var(--page-bg)" }}>
    <div className="space-y-3 min-w-0">
      <VideoSearch items={searchItems} back={back} />
      <div className="-mx-4 md:mx-0">
        <VideoFrame id={id} title={title} flat back={back} prev={prevId} next={nextId} autoplay={autoplay} />
      </div>
      <div className="flex items-start gap-2"><h1 className="text-lg font-bold leading-snug flex-1 min-w-0">{title}</h1><StudySound /></div>
      <VideoDesc meta={[channel, module].filter(Boolean).join(" · ")} desc={desc} lesson={lesson?.title} />
    </div>
    <div className="mt-6 md:mt-0 min-w-0">{recs.length > 0 && <VideoRecs key={id} items={recs} back={back} />}</div>
  </div>);
}

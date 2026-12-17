"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { videoLikeAction, videoCommentAction, videoCommentDeleteAction } from "@/app/(app)/actions";

export type VComment = { id: string; body: string; created_at: string; name: string; avatar: string | null; mine: boolean };
const Ic = ({ d, fill }: { d: string; fill?: boolean }) => <svg width="20" height="20" viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
const THUMB = "M7 11v9H4v-9h3Zm0 0 4-8a2 2 0 0 1 2 2v4h5.5a2 2 0 0 1 2 2.3l-1 6A2 2 0 0 1 17.5 20H7";
const CARDS = "M4 7h12v12H4zM8 7V4h12v12h-4";
const QUIZ = "M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 18h.01";
const ago = (iso: string) => { const s = (Date.now() - new Date(iso).getTime()) / 1000; if (s < 60) return "just now"; if (s < 3600) return `${Math.floor(s / 60)} min ago`; if (s < 86400) return `${Math.floor(s / 3600)} h ago`; return `${Math.floor(s / 86400)} d ago`; };

export function VideoActions({ videoId, likes, liked, lessonId }: { videoId: string; likes: number; liked: boolean; lessonId: string | null }) {
  const [on, setOn] = useState(liked); const [n, setN] = useState(likes);
  const toggle = () => { const v = !on; setOn(v); setN((x) => x + (v ? 1 : -1)); videoLikeAction(videoId, v).then((r) => { if (r.error) { setOn(!v); setN((x) => x + (v ? -1 : 1)); } }); };
  const pill = "inline-flex items-center gap-2 h-10 rounded-full border-2 border-line bg-white px-4 text-sm font-black active:scale-95";
  return (<div className="flex flex-wrap gap-2">
    <button type="button" onClick={toggle} aria-pressed={on} className={`${pill} ${on ? "!border-info !bg-info-soft !text-info-dark" : ""}`}><Ic d={THUMB} fill={on} />{n}</button>
    {lessonId && <Link href={`/lesson/${lessonId}#check-yourself`} className={pill}><Ic d={QUIZ} />Quiz yourself</Link>}
    {lessonId && <Link href={`/lesson/${lessonId}`} className={pill}><Ic d={CARDS} />Flashcards</Link>}
  </div>);
}

export function VideoComments({ videoId, initial }: { videoId: string; initial: VComment[] }) {
  const [list, setList] = useState(initial); const [text, setText] = useState(""); const [err, setErr] = useState<string | null>(null); const [pending, start] = useTransition();
  const post = () => start(async () => {
    setErr(null); const body = text.trim(); if (!body) return;
    const r = await videoCommentAction(videoId, body); if (r.error) { setErr(r.error); return; }
    setList((l) => [{ id: `n${Date.now()}`, body, created_at: new Date().toISOString(), name: "You", avatar: null, mine: true }, ...l]); setText("");
  });
  const del = (id: string) => { setList((l) => l.filter((c) => c.id !== id)); if (!id.startsWith("n")) videoCommentDeleteAction(id); };
  return (<section className="space-y-3">
    <h2 className="text-lg font-black">Comments <span className="text-muted">{list.length}</span></h2>
    <div className="flex items-start gap-2">
      <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={500} rows={2} placeholder="Share an idea or a suggestion about this video" className="flex-1 rounded-2xl border-2 border-line px-3 py-2 font-semibold resize-none" />
      <button type="button" onClick={post} disabled={pending || !text.trim()} className="btn btn-theme !min-h-10 !px-4 !text-sm">{pending ? "Posting" : "Post"}</button>
    </div>
    {err && <p className="text-sm font-bold text-bad-dark">{err}</p>}
    <ul className="space-y-3">{list.map((c) => (<li key={c.id} className="flex gap-3">
      <span className="grid place-items-center size-9 shrink-0 rounded-full bg-snow border-2 border-line text-sm font-black">{c.name.slice(0, 1).toUpperCase()}</span>
      <div className="min-w-0 flex-1"><div className="text-xs font-bold text-muted"><span className="font-black">{c.name}</span> · {ago(c.created_at)}</div><p className="font-semibold break-words whitespace-pre-wrap">{c.body}</p></div>
      {c.mine && <button type="button" onClick={() => del(c.id)} aria-label="Delete comment" className="text-muted text-sm font-black px-2">Delete</button>}
    </li>))}</ul>
    {list.length === 0 && <p className="text-sm font-semibold text-muted">No comments yet. Be the first.</p>}
  </section>);
}

"use client";
import { useState, useTransition } from "react";
import { videoLikeAction, videoCommentAction, videoCommentDeleteAction } from "@/app/(app)/actions";

export type VComment = { id: string; body: string; created_at: string; name: string; avatar: string | null; mine: boolean };
const Ic = ({ d, fill }: { d: string; fill?: boolean }) => <svg width="20" height="20" viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
const THUMB = "M7 11v9H4v-9h3Zm0 0 4-8a2 2 0 0 1 2 2v4h5.5a2 2 0 0 1 2 2.3l-1 6A2 2 0 0 1 17.5 20H7";
const ago = (iso: string) => { const s = (Date.now() - new Date(iso).getTime()) / 1000; if (s < 60) return "just now"; if (s < 3600) return `${Math.floor(s / 60)} min ago`; if (s < 86400) return `${Math.floor(s / 3600)} h ago`; return `${Math.floor(s / 86400)} d ago`; };

export function VideoActions({ videoId, likes, liked, lessonId }: { videoId: string; likes: number; liked: boolean; lessonId: string | null }) {
  const [on, setOn] = useState(liked); const [n, setN] = useState(likes);
  const toggle = () => { const v = !on; setOn(v); setN((x) => x + (v ? 1 : -1)); videoLikeAction(videoId, v).then((r) => { if (r.error) { setOn(!v); setN((x) => x + (v ? -1 : 1)); } }); };
  const pill = "inline-flex items-center gap-2 h-9 rounded-full bg-neutral-100 px-4 text-sm font-semibold active:scale-95";
  return (<div className="flex flex-wrap gap-2">
    <button type="button" onClick={toggle} aria-pressed={on} className={`${pill} ${on ? "!bg-neutral-900 !text-white" : ""}`}><Ic d={THUMB} fill={on} />{n}</button>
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
    <h2 className="text-base font-bold">Comments <span className="font-medium text-neutral-500">{list.length}</span></h2>
    <div className="flex items-start gap-2">
      <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={500} rows={2} placeholder="Share an idea or a suggestion about this video" className="flex-1 rounded-xl bg-neutral-100 px-3 py-2 text-sm resize-none outline-none" />
      <button type="button" onClick={post} disabled={pending || !text.trim()} className="h-9 rounded-full bg-neutral-900 px-4 text-sm font-semibold text-white disabled:opacity-40">{pending ? "Posting" : "Post"}</button>
    </div>
    {err && <p className="text-sm font-bold text-bad-dark">{err}</p>}
    <ul className="space-y-3">{list.map((c) => (<li key={c.id} className="flex gap-3">
      <span className="grid place-items-center size-9 shrink-0 rounded-full bg-neutral-200 text-sm font-bold text-neutral-600">{c.name.slice(0, 1).toUpperCase()}</span>
      <div className="min-w-0 flex-1"><div className="text-xs font-bold text-muted"><span className="font-black">{c.name}</span> · {ago(c.created_at)}</div><p className="text-sm break-words whitespace-pre-wrap">{c.body}</p></div>
      {c.mine && <button type="button" onClick={() => del(c.id)} aria-label="Delete comment" className="text-muted text-sm font-black px-2">Delete</button>}
    </li>))}</ul>
    {list.length === 0 && <p className="text-sm font-semibold text-muted">No comments yet. Be the first.</p>}
  </section>);
}

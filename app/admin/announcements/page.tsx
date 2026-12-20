import { requireUser } from "@/lib/session";
import { AForm, F, ActionButton } from "@/components/AdminForm";
import { createAnnouncement, toggleAnnouncement, deleteAnnouncement } from "../actions";

export const metadata = { title: "Announcements" };
type A = { id: string; title: string; body: string | null; published: boolean; created_at: string; published_at: string | null };
const when = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function Row({ a }: { a: A }) {
  return (<article className="card space-y-2">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0"><h3 className="font-black break-words">{a.title}</h3><p className="text-xs font-bold text-muted">{a.published ? `Sent ${when(a.published_at ?? a.created_at)}` : `Draft from ${when(a.created_at)}`}</p></div>
      <span className="chip shrink-0" style={a.published ? { background: "var(--color-ok)", color: "#fff" } : undefined}>{a.published ? "Sent" : "Draft"}</span></div>
    {a.body && <p className="text-sm whitespace-pre-line break-words">{a.body}</p>}
    <div className="flex flex-wrap items-center gap-2 pt-1">
      <form action={toggleAnnouncement}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="published" value={String(!a.published)} /><button className="adm-btn">{a.published ? "Take back" : "Send to everyone"}</button></form>
      <ActionButton action={deleteAnnouncement} id={a.id} label="Delete" confirm={a.published ? "Delete this message? It is removed from every learner's notifications too." : "Delete this draft?"} /></div>
  </article>);
}

export default async function Announcements() {
  const { sb, isAdmin } = await requireUser();
  if (!isAdmin) return <div className="card">Administrators only.</div>;
  const { data } = await sb.from("announcements").select("id,title,body,published,created_at,published_at").order("created_at", { ascending: false });
  const list = (data ?? []) as A[]; const sent = list.filter((a) => a.published), drafts = list.filter((a) => !a.published);
  return (<div className="space-y-4">
    <div><h1 className="text-2xl font-black">Message everyone</h1><p className="text-sm text-muted">Write a message, save it as a draft, or send it to all learners. A sent message appears in their notifications and opens once as a pop-up. Delete removes it from their notifications as well.</p></div>
    <section className="card"><AForm action={createAnnouncement} submit="Save message"><F label="Title" name="title" required /><F label="Message" name="body" />
      <label className="flex items-center gap-2 font-bold"><input type="checkbox" name="published" className="size-5 accent-black" /> Send to everyone now</label></AForm></section>
    <h2 className="text-sm font-black uppercase tracking-widest text-muted">Sent ({sent.length})</h2>
    {sent.map((a) => <Row key={a.id} a={a} />)}{!sent.length && <p className="text-muted text-sm">Nothing sent yet.</p>}
    <h2 className="text-sm font-black uppercase tracking-widest text-muted">Drafts ({drafts.length})</h2>
    {drafts.map((a) => <Row key={a.id} a={a} />)}{!drafts.length && <p className="text-muted text-sm">No drafts.</p>}
  </div>);
}

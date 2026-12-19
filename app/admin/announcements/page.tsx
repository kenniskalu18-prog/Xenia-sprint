import { requireUser } from "@/lib/session";
import { AForm, F } from "@/components/AdminForm";
import { createAnnouncement, toggleAnnouncement } from "../actions";

export const metadata = { title: "Announcements" };
export default async function Announcements() {
  const { sb, isAdmin } = await requireUser();
  if (!isAdmin) return <div className="card">Administrators only.</div>;
  const { data } = await sb.from("announcements").select("*").order("created_at", { ascending: false });
  return (<><h1 className="text-2xl font-black">Message everyone</h1><p className="text-sm text-muted">Write a message and keep it as a draft, or send it to all learners now. It appears in their notifications and opens once as a pop-up they can close. Unpublish takes it back.</p>
    <section className="card"><AForm action={createAnnouncement} submit="Save message"><F label="Title" name="title" required /><F label="Message" name="body" />
      <label className="flex items-center gap-2"><input type="checkbox" name="published" className="size-5 accent-black" /> Send to everyone now</label></AForm></section>
    <div className="card divide-y divide-line">{data?.map((a) => (
      <div key={a.id} className="py-2 flex justify-between gap-2 items-center"><span><b>{a.title}</b> <span className="chip">{a.published ? "sent" : "draft"}</span><br /><span className="text-sm text-muted">{a.body}</span></span>
        <form action={toggleAnnouncement}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="published" value={String(!a.published)} /><button className="btn !min-h-9 !py-1">{a.published ? "Unpublish" : "Send to everyone"}</button></form></div>))}
      {!data?.length && <p className="text-muted py-2">None yet.</p>}</div></>);
}

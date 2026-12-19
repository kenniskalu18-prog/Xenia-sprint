"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import { Avatar } from "@/components/Avatar";
import { setRole, setUserStatus, removeFromClass, resetUser } from "@/app/admin/actions";

export type Person = { id: string; name: string; avatar: string | null; status: string; cohort: string | null; roles: string[]; me: boolean };
const ROLE_INFO: Record<string, string> = {
  editor: "Can write and edit lessons, notes, questions and flashcards.",
  moderator: "Can look at reports and flagged questions and mark them handled. Cannot change content or people.",
  admin: "Everything a moderator and editor can do, plus manage learners and invite codes.",
  super_admin: "Full control, including roles, activity and settings.",
};
const label = (r: string) => r.replace("_", " ");

/** Tidy list of people: picture, name and roles. Tap one to open a sheet with everything you can do to them. */
export function PeopleManager({ people, isSuper }: { people: Person[]; isSuper: boolean }) {
  const [open, setOpen] = useState<Person | null>(null);
  const [q, setQ] = useState("");
  const list = people.filter((p) => !q.trim() || p.name.toLowerCase().includes(q.toLowerCase().trim()));
  const roles = ["editor", "moderator", "admin", "super_admin"].filter((r) => isSuper || !r.includes("admin"));
  const act = "btn w-full !min-h-12 !justify-start !px-4 text-left";
  return (<>
    <input className="input" type="search" placeholder="Search people" value={q} onChange={(e) => setQ(e.target.value)} />
    <ul className="card !p-0 divide-y divide-line overflow-hidden">{list.map((p) => (
      <li key={p.id}><button type="button" onClick={() => setOpen(p)} className="w-full flex items-center gap-3 px-4 py-3 text-left active:bg-snow">
        <Avatar avatar={p.avatar} name={p.name} size={44} />
        <span className="min-w-0 flex-1"><span className="block font-black truncate">{p.name}{p.me ? " (you)" : ""}</span>
          <span className="flex flex-wrap gap-1 mt-0.5">{p.roles.length ? p.roles.map((r) => <span key={r} className="chip !text-[10px]">{label(r)}</span>) : <span className="text-xs font-bold text-muted">Student</span>}{p.cohort && <span className="chip !text-[10px]">{p.cohort}</span>}{p.status === "suspended" && <span className="chip !text-[10px] !bg-bad-soft !text-bad">suspended</span>}</span></span>
        <span aria-hidden className="set-chev" />
      </button></li>))}
      {!list.length && <li className="p-4 text-sm font-bold text-muted">No one matches.</li>}</ul>
    {open && createPortal(<div className="fixed inset-0 z-[95] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label={`Manage ${open.name}`} style={{ background: "rgba(0,0,0,.55)" }} onClick={() => setOpen(null)}>
      <div onClick={(e) => e.stopPropagation()} className="mx-auto w-full max-w-md rounded-t-3xl bg-paper px-5 pt-5 space-y-3 max-h-[88dvh] overflow-y-auto" style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
        <div className="flex items-center gap-3"><Avatar avatar={open.avatar} name={open.name} size={56} /><div className="min-w-0"><h2 className="text-xl font-black truncate">{open.name}</h2><p className="text-xs font-bold text-muted">{open.roles.length ? open.roles.map(label).join(", ") : "Student"}</p></div></div>
        {open.me ? <p className="text-sm font-bold text-muted">You cannot change your own roles.</p> : <>
          <div className="space-y-2"><h3 className="text-xs font-black uppercase tracking-widest text-muted">Roles</h3>
            {roles.map((r) => { const has = open.roles.includes(r); return (<form key={r} action={setRole} onSubmit={() => setOpen(null)}><input type="hidden" name="user" value={open.id} /><input type="hidden" name="role" value={r} /><input type="hidden" name="op" value={has ? "revoke" : "grant"} />
              <button className={act}><span className="min-w-0"><span className="block font-black">{has ? "Remove" : "Make"} {label(r)}</span><span className="block text-xs font-semibold text-muted normal-case tracking-normal whitespace-normal">{ROLE_INFO[r]}</span></span></button></form>); })}</div>
          <div className="space-y-2"><h3 className="text-xs font-black uppercase tracking-widest text-muted">Account</h3>
            {open.cohort && <form action={removeFromClass} onSubmit={() => setOpen(null)}><input type="hidden" name="user" value={open.id} /><button className={act}>Remove from {open.cohort}</button></form>}
            <form action={setUserStatus} onSubmit={() => setOpen(null)}><input type="hidden" name="user" value={open.id} /><input type="hidden" name="status" value={open.status === "active" ? "suspended" : "active"} /><button className={act}>{open.status === "active" ? "Suspend this person" : "Reactivate this person"}</button></form>
            <details className="rounded-2xl border-2 border-line"><summary className="px-4 py-3 font-black cursor-pointer list-none">Reset progress</summary>
              <div className="px-3 pb-3 space-y-2"><p className="text-xs font-semibold text-muted">Clears this person&apos;s data. It cannot be undone.</p>
                <form action={resetUser} onSubmit={() => setOpen(null)}><input type="hidden" name="user" value={open.id} /><input type="hidden" name="what" value="xp" /><button className={act}>Reset XP and streak</button></form>
                <form action={resetUser} onSubmit={() => setOpen(null)}><input type="hidden" name="user" value={open.id} /><input type="hidden" name="what" value="all" /><button className={`${act} !text-bad`}>Reset everything</button></form></div></details></div></>}
        <button type="button" className="w-full py-3 font-black text-muted" onClick={() => setOpen(null)}>Close</button>
      </div></div>, document.body)}
  </>);
}

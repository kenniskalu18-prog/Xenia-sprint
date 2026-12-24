"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import { Avatar } from "@/components/Avatar";
import Link from "next/link";
import { setRole, setUserStatus, removeFromClass, resetUserSafe } from "@/app/admin/actions";

export type Person = { id: string; name: string; avatar: string | null; status: string; cohort: string | null; roles: string[]; me: boolean; school: string | null; classes: string[]; plan?: string | null; email?: string | null; phone?: string | null };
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
  const list = people.filter((p) => !q.trim() || `${p.name} ${p.email ?? ""} ${p.phone ?? ""}`.toLowerCase().includes(q.toLowerCase().trim()));
  const roles = ["editor", "moderator", "admin", "super_admin"].filter((r) => isSuper || !r.includes("admin"));
  const act = "flex w-full items-center justify-between gap-3 border-t border-line py-3 text-left font-bold active:bg-snow";
  return (<>
    <input className="input" type="search" placeholder="Search people" value={q} onChange={(e) => setQ(e.target.value)} />
    <ul className="card !p-0 divide-y divide-line overflow-hidden">{list.map((p) => (
      <li key={p.id}><button type="button" onClick={() => setOpen(p)} className="w-full flex items-center gap-3 px-4 py-3 text-left active:bg-snow">
        <Avatar avatar={p.avatar} name={p.name} size={44} />
        <span className="min-w-0 flex-1"><span className="block font-black truncate">{p.name}{p.me ? " (you)" : ""}</span>
          {p.plan && <span className="block text-xs font-black text-gold-deep">{p.plan}</span>}<span className="flex flex-wrap gap-1 mt-0.5">{p.roles.length ? p.roles.map((r) => <span key={r} className="chip !text-[10px]">{label(r)}</span>) : <span className="text-xs font-bold text-muted">Student</span>}{p.cohort && <span className="chip !text-[10px]">{p.cohort}</span>}{p.status === "suspended" && <span className="chip !text-[10px] !bg-bad-soft !text-bad">suspended</span>}</span></span>
        <span aria-hidden className="set-chev" />
      </button></li>))}
      {!list.length && <li className="p-4 text-sm font-bold text-muted">No one matches.</li>}</ul>
    {open && createPortal(<div className="fixed inset-0 z-[95] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label={`Manage ${open.name}`} style={{ background: "rgba(0,0,0,.55)" }} onClick={() => setOpen(null)}>
      <div onClick={(e) => e.stopPropagation()} className="mx-auto w-full max-w-md rounded-t-3xl bg-paper px-5 pt-5 space-y-3 max-h-[80dvh] overflow-y-auto" style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
        <div className="flex items-center gap-3"><Avatar avatar={open.avatar} name={open.name} size={52} /><div className="min-w-0"><h2 className="text-lg font-black truncate">{open.name}</h2><p className="text-xs font-bold text-muted">{open.roles.length ? open.roles.map(label).join(", ") : "Student"}</p></div></div>
        <dl className="rounded-2xl bg-snow px-4 py-2.5 text-sm">
          <div className="flex justify-between gap-4 py-1"><dt className="font-bold text-muted">Phone</dt><dd className="min-w-0 text-right font-black">{open.phone ? <a className="text-info" href={`tel:${open.phone}`}>{open.phone}</a> : "Not given yet"}</dd></div>
          <div className="flex justify-between gap-4 py-1"><dt className="font-bold text-muted">Email</dt><dd className="min-w-0 text-right font-black break-all">{open.email ? <a className="text-info" href={`mailto:${open.email}`}>{open.email}</a> : "None"}</dd></div>
          <div className="flex justify-between gap-4 py-1"><dt className="font-bold text-muted">School</dt><dd className="min-w-0 text-right font-black">{open.school ?? "No school selected yet"}</dd></div>
          <div className="flex justify-between gap-4 py-1"><dt className="font-bold text-muted">{open.classes.length === 1 ? "Class" : "Classes"}</dt><dd className="min-w-0 text-right font-black">{open.classes.length ? open.classes.join(", ") : "Not in a class yet"}</dd></div>
        </dl>
        {open.me ? <p className="text-sm font-bold text-muted">You cannot change your own roles.</p> : <>
          <div><h3 className="pb-1 text-xs font-black uppercase tracking-widest text-muted">Roles</h3>
            {roles.map((r) => { const has = open.roles.includes(r); return (<form key={r} action={setRole} onSubmit={() => setOpen(null)}><input type="hidden" name="user" value={open.id} /><input type="hidden" name="role" value={r} /><input type="hidden" name="op" value={has ? "revoke" : "grant"} />
              <button className={act} title={ROLE_INFO[r]}><span className="min-w-0"><span className={`block ${has ? "text-bad" : ""}`}>{has ? "Remove" : "Make"} {label(r)}</span><span className="block text-xs font-semibold leading-snug text-muted">{ROLE_INFO[r]}</span></span></button></form>); })}</div>
          <div><h3 className="pb-1 text-xs font-black uppercase tracking-widest text-muted">Account</h3>
            <Link href={`/admin/activity/${open.id}`} className={act}>See full progress and activity<span aria-hidden className="set-chev" /></Link>
            {open.cohort && <form action={removeFromClass} onSubmit={() => setOpen(null)}><input type="hidden" name="user" value={open.id} /><button className={`${act} text-bad`}>Remove from {open.cohort}</button></form>}
            <form action={setUserStatus} onSubmit={() => setOpen(null)}><input type="hidden" name="user" value={open.id} /><input type="hidden" name="status" value={open.status === "active" ? "suspended" : "active"} /><button className={`${act} ${open.status === "active" ? "text-bad" : ""}`}>{open.status === "active" ? "Suspend this person" : "Reactivate this person"}</button></form>
            <ResetBox key={open.id} id={open.id} name={open.name} onDone={() => setOpen(null)} />
          </div></>}
        <button type="button" className="w-full py-3 font-black text-muted" onClick={() => setOpen(null)}>Close</button>
      </div></div>, document.body)}
  </>);
}

function ResetBox({ id, name, onDone }: { id: string; name: string; onDone: () => void }) {
  const [what, setWhat] = useState<"xp" | "all">("xp"); const [nm, setNm] = useState(""); const [pw, setPw] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  return (<details className="border-t border-line"><summary className="py-3 font-bold text-bad cursor-pointer list-none">Reset progress</summary>
    <div className="px-3 pb-3 space-y-2">
      <p className="text-xs font-semibold text-muted">This cannot be undone. They get a notification. Type their name and your admin password to confirm.</p>
      <div className="flex gap-2"><button type="button" onClick={() => setWhat("xp")} className={`flex-1 rounded-xl border-2 py-2 text-sm font-black ${what === "xp" ? "border-info" : "border-line"}`}>XP and streak</button><button type="button" onClick={() => setWhat("all")} className={`flex-1 rounded-xl border-2 py-2 text-sm font-black ${what === "all" ? "border-bad text-bad" : "border-line"}`}>Everything</button></div>
      <input className="input w-full" placeholder={`Type: ${name}`} value={nm} onChange={(e) => setNm(e.target.value)} autoComplete="off" />
      <input className="input w-full" type="password" placeholder="Your admin password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
      {err && <p className="text-sm font-bold text-bad" role="alert">{err}</p>}
      <button type="button" disabled={busy || !nm || !pw} className="btn w-full !text-bad" onClick={async () => { setBusy(true); setErr(""); const r = await resetUserSafe(id, what, nm, pw); setBusy(false); if (r.ok) onDone(); else setErr(r.error ?? "Could not reset."); }}>{busy ? "Checking…" : what === "all" ? "Reset everything" : "Reset XP and streak"}</button>
    </div></details>);
}

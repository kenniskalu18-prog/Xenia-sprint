"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { classUpdateAction, classSetCodeAction, classRemoveMemberAction, answerRequestAction, classFindUsersAction, classAddMemberAction, classSetAdminAction, classDeleteAction, leaveClassAction } from "@/app/(app)/actions";

type M = { id: string; name: string; avatar: string | null; xp: number; admin: boolean; owner: boolean };
export type Detail = { id: string; name: string; join_mode: "open" | "approval"; owner_id: string; me: string; is_admin: boolean; is_owner: boolean; code: string | null; members: M[]; requests: { id: string; name: string; avatar: string | null }[] };

const Round = ({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) => (
  <button type="button" onClick={onClick} className="flex flex-col items-center gap-1.5 flex-1"><span className="h-14 w-full max-w-[84px] rounded-full border-2 border-line bg-white flex items-center justify-center text-ink">{children}</span><span className="text-sm font-bold">{label}</span></button>);
const ic = (d: string) => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
const Tag = ({ children }: { children: React.ReactNode }) => <span className="text-xs font-black text-muted border border-line rounded-full px-2 py-0.5">{children}</span>;

export function ClassManager({ d }: { d: Detail }) {
  const router = useRouter();
  const [tab, setTab] = useState<"members" | "settings">("members");
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const [aq, setAq] = useState("");
  const [found, setFound] = useState<{ id: string; name: string; avatar: string | null }[]>([]);
  const [sheet, setSheet] = useState<M | null>(null);
  const [name, setName] = useState(d.name);
  const [code, setCode] = useState(d.code ?? "");
  const [approval, setApproval] = useState(d.join_mode === "approval");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [confirm, setConfirm] = useState<"leave" | "delete" | null>(null);
  const [pending, start] = useTransition();
  const run = (f: () => Promise<{ ok?: boolean; error?: string }>, ok: string, after?: () => void) => start(async () => { const r = await f(); setMsg(r.ok ? { ok: true, t: ok } : { ok: false, t: r.error ?? "Something went wrong." }); if (r.ok) { after?.(); router.refresh(); } });
  useEffect(() => { if (!adding || aq.trim().length < 2) { setFound([]); return; } const t = setTimeout(async () => setFound(await classFindUsersAction(d.id, aq)), 250); return () => clearTimeout(t); }, [aq, adding, d.id]);
  const list = d.members.filter((m) => m.name.toLowerCase().includes(q.trim().toLowerCase()));
  const copy = async () => { if (d.code) { try { await navigator.clipboard.writeText(d.code); setMsg({ ok: true, t: "Class code copied." }); } catch { setMsg({ ok: false, t: `Your class code is ${d.code}` }); } } };

  return (<div className="space-y-4">
    <div className="text-center space-y-1">
      <div className="mx-auto h-24 w-24 rounded-full bg-gold-soft border-2 border-line flex items-center justify-center text-4xl font-black text-gold-deep">{d.name.slice(0, 1).toUpperCase()}</div>
      <h1 className="text-2xl font-black">{d.name}</h1>
      <p className="text-sm font-semibold text-muted">Class · {d.members.length} member{d.members.length === 1 ? "" : "s"}</p>
    </div>
    {d.is_admin && <div className="flex gap-3">
      <Round label="Add" onClick={() => { setTab("members"); setAdding(true); }}>{ic("M12 5v14M5 12h14")}</Round>
      <Round label="Invite" onClick={copy}>{ic("M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v14")}</Round>
      <Round label="Search" onClick={() => { setTab("members"); document.getElementById("member-search")?.focus(); }}>{ic("M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3")}</Round>
    </div>}
    <div className="lib-tabs" role="tablist">
      <button role="tab" aria-selected={tab === "members"} className={tab === "members" ? "on" : ""} onClick={() => setTab("members")}>Members<span>{d.members.length}</span></button>
      {d.is_admin && <button role="tab" aria-selected={tab === "settings"} className={tab === "settings" ? "on" : ""} onClick={() => setTab("settings")}>Settings</button>}
      {!d.is_admin && <button role="tab" aria-selected={tab === "settings"} className={tab === "settings" ? "on" : ""} onClick={() => setTab("settings")}>Class</button>}
    </div>
    {msg && <p role="status" className={`text-sm font-bold text-center ${msg.ok ? "text-ok" : "text-bad"}`}>{msg.t}</p>}

    {tab === "members" && <>
      {d.is_admin && d.requests.length > 0 && <section className="card space-y-2"><h2 className="font-black">Join requests ({d.requests.length})</h2>
        {d.requests.map((r) => <div key={r.id} className="flex items-center gap-3"><Avatar avatar={r.avatar} name={r.name} size={40} /><span className="flex-1 font-bold truncate">{r.name}</span>
          <button className="btn !py-1.5 !px-3 text-sm" disabled={pending} onClick={() => run(() => answerRequestAction(r.id, false), "Declined.")}>Decline</button>
          <button className="btn btn-gold !py-1.5 !px-3 text-sm" disabled={pending} onClick={() => run(() => answerRequestAction(r.id, true), "Accepted.")}>Accept</button></div>)}</section>}
      <input id="member-search" className="input w-full" type="text" inputMode="search" placeholder="Search members" value={q} onChange={(e) => setQ(e.target.value)} />
      <section className="card !p-0 overflow-hidden">
        {d.is_admin && <button type="button" onClick={() => setAdding((a) => !a)} className="w-full flex items-center gap-3 p-3 border-b border-line text-left"><span className="h-11 w-11 rounded-full bg-snow border-2 border-line flex items-center justify-center">{ic("M12 5v14M5 12h14")}</span><span className="font-black">Add members</span></button>}
        {adding && d.is_admin && <div className="p-3 border-b border-line space-y-2 bg-snow">
          <input className="input w-full" autoFocus placeholder="Type a name (2 letters or more)" value={aq} onChange={(e) => setAq(e.target.value)} />
          {found.map((u) => <div key={u.id} className="flex items-center gap-3"><Avatar avatar={u.avatar} name={u.name} size={40} /><span className="flex-1 font-bold truncate">{u.name}</span><button className="btn btn-gold !py-1.5 !px-3 text-sm" disabled={pending} onClick={() => run(() => classAddMemberAction(d.id, u.id), `${u.name} was added.`, () => { setFound((f) => f.filter((x) => x.id !== u.id)); })}>Add</button></div>)}
          {aq.trim().length >= 2 && found.length === 0 && <p className="text-sm font-semibold text-muted">No one found.</p>}</div>}
        <ul className="divide-y divide-line">{list.map((m) => (
          <li key={m.id}><button type="button" className="w-full flex items-center gap-3 p-3 text-left" onClick={() => { if (d.is_admin && m.id !== d.me && !m.owner) setSheet(m); }}>
            <Avatar avatar={m.avatar} name={m.name} size={44} />
            <span className="min-w-0 flex-1"><span className="block font-black truncate">{m.id === d.me ? "You" : m.name}</span><span className="block text-xs font-semibold text-muted">{m.xp} XP</span></span>
            {m.owner ? <Tag>Owner</Tag> : m.admin ? <Tag>Admin</Tag> : null}</button></li>))}
          {list.length === 0 && <li className="p-4 text-center font-bold text-muted">No members match.</li>}</ul>
      </section>
    </>}

    {tab === "settings" && d.is_admin && <section className="card space-y-4">
      <label className="block text-sm font-black">Class name<input className="input mt-1" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} /></label>
      <label className="flex items-start gap-3 text-sm font-bold"><input type="checkbox" className="mt-1 h-5 w-5 accent-[#6A3DE0]" checked={approval} onChange={(e) => setApproval(e.target.checked)} /><span>Approve new members<span className="block text-xs font-semibold text-muted">People who enter your code wait until an admin accepts them.</span></span></label>
      <button className="btn btn-gold w-full" disabled={pending} onClick={() => run(() => classUpdateAction(d.id, name, approval), "Saved.")}>Save</button>
      <div className="border-t border-line pt-4 space-y-2">
        <label className="block text-sm font-black">Class code (invite)<input className="input mt-1 uppercase tracking-widest" value={code} maxLength={20} onChange={(e) => setCode(e.target.value)} autoComplete="off" /></label>
        <div className="flex gap-2"><button className="btn flex-1" onClick={copy}>Copy code</button><button className="btn flex-1" disabled={pending} onClick={() => run(() => classSetCodeAction(d.id, code), "Code changed. The old code no longer works.")}>Change code</button></div>
      </div>
    </section>}

    {tab === "settings" && !d.is_admin && <section className="card text-sm font-semibold text-muted">You are a member of this class. Admins manage the class and its members.</section>}

    <section className="card !p-0 overflow-hidden divide-y divide-line">
      {d.is_owner || d.owner_id === d.me
        ? <button className="w-full p-4 text-left font-black text-bad" onClick={() => setConfirm("delete")}>Delete class</button>
        : <button className="w-full p-4 text-left font-black text-bad" onClick={() => setConfirm("leave")}>Exit class</button>}
    </section>

    {sheet && <div className="fixed inset-0 z-[80] bg-black/50 flex items-end justify-center" onClick={() => setSheet(null)}>
      <div className="bg-white w-full max-w-md rounded-t-3xl p-4 space-y-1" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 pb-2"><Avatar avatar={sheet.avatar} name={sheet.name} size={44} /><div className="font-black">{sheet.name}</div></div>
        {d.is_owner && <button className="w-full text-left p-3 font-black" disabled={pending} onClick={() => { const m = sheet; setSheet(null); run(() => classSetAdminAction(d.id, m.id, !m.admin), m.admin ? "Admin removed." : "Now an admin."); }}>{sheet.admin ? "Dismiss as admin" : "Make class admin"}</button>}
        {(d.is_owner || !sheet.admin) && <button className="w-full text-left p-3 font-black text-bad" disabled={pending} onClick={() => { const m = sheet; setSheet(null); run(() => classRemoveMemberAction(d.id, m.id), `${m.name} was removed.`); }}>Remove from class</button>}
        <button className="w-full text-left p-3 font-black text-muted" onClick={() => setSheet(null)}>Cancel</button>
      </div></div>}

    {confirm && <div className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-4" onClick={() => setConfirm(null)}>
      <div className="bg-white w-full max-w-sm rounded-3xl p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-black">{confirm === "delete" ? "Delete this class?" : "Exit this class?"}</h2>
        <p className="text-sm font-semibold text-muted">{confirm === "delete" ? "Every member leaves the class and the class leaderboard is removed. Their XP and progress stay with them. This cannot be undone." : "You keep your XP and progress, but you leave the class leaderboard. You can rejoin with the class code."}</p>
        <div className="flex gap-2"><button className="btn flex-1" onClick={() => setConfirm(null)}>Cancel</button>
          <button className="btn btn-gold flex-1" disabled={pending} onClick={() => run(() => (confirm === "delete" ? classDeleteAction(d.id) : leaveClassAction()), confirm === "delete" ? "Class deleted." : "You left the class.", () => { setConfirm(null); router.push("/compete"); })}>{confirm === "delete" ? "Delete" : "Exit"}</button></div>
      </div></div>}
  </div>);
}

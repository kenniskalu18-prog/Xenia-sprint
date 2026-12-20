"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { Mascot, CHAR_NAMES, type CharName } from "@/components/Mascot";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { SchoolPicker, schoolValue } from "@/components/SchoolPicker";
import { supabaseBrowser } from "@/lib/supabase/client";
import { SCHOOLS } from "@/lib/schools";
import { classUpdateAction, classSetCodeAction, classSetSchoolAction, classRemoveMemberAction, answerRequestAction, classFindUsersAction, classAddMemberAction, classSetAdminAction, classDeleteAction, classSetAvatarAction, leaveClassAction } from "@/app/(app)/actions";

type M = { id: string; name: string; avatar: string | null; xp: number; admin: boolean; owner: boolean };
export type Detail = { id: string; name: string; avatar: string | null; join_mode: "open" | "approval"; owner_id: string; me: string; is_admin: boolean; is_owner: boolean; code: string | null; members: M[]; requests: { id: string; name: string; avatar: string | null }[] };

const Round = ({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) => (
  <button type="button" onClick={onClick} className="flex flex-col items-center gap-1.5 flex-1"><span className="h-14 w-full max-w-[84px] rounded-full border-2 border-line bg-white flex items-center justify-center text-ink">{children}</span><span className="text-sm font-bold">{label}</span></button>);
const ic = (d: string) => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
async function squareDataUrl(file: File, px = 192): Promise<string> {
  const bmp = await createImageBitmap(file); const side = Math.min(bmp.width, bmp.height);
  const c = document.createElement("canvas"); c.width = c.height = px;
  c.getContext("2d")!.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, px, px);
  return c.toDataURL("image/jpeg", 0.8);
}
/** A mascot drawn onto a white square, saved the same way as an uploaded photo. */
async function charDataUrl(name: CharName, px = 192): Promise<string> {
  const img = new Image(); img.src = `/mascot/chars/${name}.webp`; await img.decode();
  const c = document.createElement("canvas"); c.width = c.height = px; const g = c.getContext("2d")!;
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, px, px);
  const k = Math.min((px * 0.86) / img.width, (px * 0.86) / img.height); const w = img.width * k, h = img.height * k;
  g.drawImage(img, (px - w) / 2, (px - h) / 2 + px * 0.02, w, h);
  return c.toDataURL("image/jpeg", 0.85);
}
export function ClassLogo({ avatar, name, size }: { avatar: string | null; name: string; size: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (avatar) return <img src={avatar} alt="" data-keep="1" width={size} height={size} style={{ width: size, height: size, backgroundColor: "#ffffff" }} className="rounded-full object-cover border-2 border-line" />;
  return <span style={{ width: size, height: size, fontSize: size * 0.4 }} className="rounded-full bg-gold-soft border-2 border-line inline-flex items-center justify-center font-black text-gold-deep">{name.slice(0, 1).toUpperCase()}</span>;
}
const Tag = ({ children }: { children: React.ReactNode }) => <span className="text-xs font-black text-muted border border-line rounded-full px-2 py-0.5">{children}</span>;

export function ClassManager({ d }: { d: Detail }) {
  const router = useRouter();
  const [tab, setTab] = useState<"members" | "settings">("members");
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  type Who = { id: string; name: string; avatar: string | null; tag: string };
  const [invSheet, setInvSheet] = useState<Who[] | null>(null), [invSent, setInvSent] = useState<Set<string>>(new Set());
  const [aq, setAq] = useState("");
  const [found, setFound] = useState<{ id: string; name: string; avatar: string | null }[]>([]);
  const [sheet, setSheet] = useState<M | null>(null);
  const [name, setName] = useState(d.name);
  const [code, setCode] = useState(d.code ?? "");
  const [approval, setApproval] = useState(d.join_mode === "approval");
  const [school, setSchool] = useState(""); const [otherSchool, setOtherSchool] = useState("");
  useEffect(() => { supabaseBrowser().rpc("my_classes").then(({ data }) => { const c = ((data ?? []) as { id: string; school: string | null }[]).find((x) => x.id === d.id); const sc = c?.school ?? ""; if (sc) { if (SCHOOLS.includes(sc)) setSchool(sc); else { setSchool("Other"); setOtherSchool(sc); } } }); }, [d.id]);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [confirm, setConfirm] = useState<"leave" | "delete" | null>(null);
  const logoIn = useRef<HTMLInputElement>(null);
  const [logoMenu, setLogoMenu] = useState<null | "menu" | "chars">(null);
  const [pw, setPw] = useState("");
  const [pending, start] = useTransition();
  const run = (f: () => Promise<{ ok?: boolean; error?: string }>, ok: string, after?: () => void) => start(async () => { const r = await f(); setMsg(r.ok ? { ok: true, t: ok } : { ok: false, t: r.error ?? "Something went wrong." }); if (r.ok) { after?.(); router.refresh(); } });
  useEffect(() => { if (!adding || aq.trim().length < 2) { setFound([]); return; } const t = setTimeout(async () => setFound(await classFindUsersAction(d.id, aq)), 250); return () => clearTimeout(t); }, [aq, adding, d.id]);
  const list = d.members.filter((m) => m.name.toLowerCase().includes(q.trim().toLowerCase()));
  const openInv = async () => { const { data } = await supabaseBrowser().rpc("streak_invitables"); const have = new Set(d.members.map((m) => m.id)); setInvSheet(((data as Who[]) ?? []).filter((w) => !have.has(w.id))); };
  const sendInv = async (id: string) => { if (invSent.has(id)) return; setInvSent((p) => new Set(p).add(id)); const { data } = await supabaseBrowser().rpc("class_invite", { p_cohort: d.id, p_users: [id] }); if (!(data as { ok: boolean } | null)?.ok) setInvSent((p) => { const n = new Set(p); n.delete(id); return n; }); };
  const copy = async () => { if (d.code) { try { await navigator.clipboard.writeText(d.code); setMsg({ ok: true, t: "Class code copied." }); } catch { setMsg({ ok: false, t: `Your class code is ${d.code}` }); } } };

  return (<div className="space-y-4">
    <div className="text-center space-y-1">
      <div className="relative mx-auto h-24 w-24">
        <ClassLogo avatar={d.avatar} name={d.name} size={96} />
        {d.is_admin && <><button type="button" aria-label="Change class picture" onClick={() => setLogoMenu("menu")} className="absolute -bottom-1 -right-1 grid place-items-center size-9 rounded-full bg-gold text-ink border-4 border-white"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" /></svg></button>
          <input ref={logoIn} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Choose class picture" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; try { const url = await squareDataUrl(f); run(() => classSetAvatarAction(d.id, url), "Class picture updated."); } catch { setMsg({ ok: false, t: "Could not use that picture." }); } }} /></>}
      </div>
      {logoMenu && createPortal(<div className="fixed inset-0 z-[90] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label="Class picture" style={{ background: "rgba(0,0,0,.55)" }} onClick={() => setLogoMenu(null)}>
        <div className="mx-auto w-full max-w-md rounded-t-3xl bg-paper px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-2 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
          {logoMenu === "menu" ? (<>
            <button type="button" className="btn w-full !min-h-14" onClick={() => { setLogoMenu(null); logoIn.current?.click(); }}>Upload photo</button>
            <button type="button" className="btn w-full !min-h-14" onClick={() => setLogoMenu("chars")}>Choose a character</button>
            {d.avatar && <button type="button" className="btn w-full !min-h-14 !text-bad" onClick={() => { setLogoMenu(null); run(() => classSetAvatarAction(d.id, null), "Class picture removed."); }}>Remove photo</button>}
            <button type="button" className="w-full py-3 font-black text-muted" onClick={() => setLogoMenu(null)}>Close</button>
          </>) : (<>
            <h2 className="text-xl font-black">Choose a character</h2>
            <div className="grid grid-cols-4 gap-3 py-2">{CHAR_NAMES.map((c) => <button key={c} type="button" aria-label={c} className="rounded-2xl border-2 border-line p-1.5 active:scale-95" style={{ background: "#ffffff" }} onClick={async () => { setLogoMenu(null); try { const url = await charDataUrl(c); run(() => classSetAvatarAction(d.id, url), "Class picture updated."); } catch { setMsg({ ok: false, t: "Could not use that character." }); } }}><Mascot name={c} size={64} /></button>)}</div>
            <button type="button" className="w-full py-3 font-black text-muted" onClick={() => setLogoMenu("menu")}>Back</button>
          </>)}
        </div></div>, document.body)}
      <h1 className="text-2xl font-black">{d.name}</h1>
      <p className="text-sm font-semibold text-muted">Class · {d.members.length} member{d.members.length === 1 ? "" : "s"}</p>
    </div>
    {d.is_admin && <div className="flex gap-3">
      <Round label="Add" onClick={() => { setTab("members"); setAdding(true); }}>{ic("M12 5v14M5 12h14")}</Round>
      <Round label="Invite" onClick={openInv}>{ic("M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v14")}</Round>
      <Round label="Search" onClick={() => { setTab("members"); document.getElementById("member-search")?.focus(); }}>{ic("M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3")}</Round>
    </div>}
    {invSheet && createPortal(<div className="confirm-back" role="dialog" aria-modal="true" aria-label="Invite to class" onClick={() => setInvSheet(null)}>
      <div className="confirm-sheet" onClick={(e) => e.stopPropagation()} style={{ justifyItems: "stretch", textAlign: "left", maxHeight: "82vh", gridTemplateRows: "auto 1fr auto" }}>
        <h2 className="text-xl text-center">Invite to {d.name}</h2>
        <ul className="grid gap-2 overflow-y-auto overscroll-contain">{invSheet.length === 0 && <li className="py-6 text-center font-bold text-muted">Nobody to invite here yet. Share the class code instead.</li>}
          {invSheet.map((x) => { const on = invSent.has(x.id); return (<li key={x.id} className="flex items-center gap-3 rounded-2xl border-2 border-line bg-paper px-3 py-2"><Avatar avatar={x.avatar} name={x.name} size={40} /><span className="min-w-0 flex-1"><span className="block truncate font-black">{x.name}</span><span className="text-[11px] font-black uppercase tracking-wide text-muted">{x.tag}</span></span>
            <button type="button" onClick={() => sendInv(x.id)} disabled={on} className="rounded-full px-4 min-h-9 text-sm font-black text-white" style={{ background: on ? "var(--color-ok)" : "var(--color-info)" }}>{on ? "Invited" : "Invite"}</button></li>); })}</ul>
        <div className="grid gap-2">{d.code && <button type="button" onClick={copy} className="btn btn-info w-full">Copy the class code</button>}<button type="button" onClick={() => setInvSheet(null)} className="w-full min-h-11 font-black text-muted">Close</button></div>
      </div></div>, document.body)}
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
      <div><div className="mb-1 text-sm font-black">School this class belongs to</div><SchoolPicker school={school} other={otherSchool} onSchool={setSchool} onOther={setOtherSchool} /></div>
      <button className="btn btn-gold w-full" disabled={pending} onClick={() => run(async () => { const r = await classUpdateAction(d.id, name, approval); if (r.error) return r; const sv = schoolValue(school, otherSchool); return sv ? classSetSchoolAction(d.id, sv) : r; }, "Saved.")}>Save</button>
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
        <p className="text-sm font-semibold text-muted">{confirm === "delete" ? "Every member leaves the class and the class leaderboard is removed. Their XP and progress stay with them. This cannot be undone. Enter your account password to confirm." : "You keep your XP and progress, but you leave the class leaderboard. You can rejoin with the class code."}</p>
        {confirm === "delete" && <input type="password" className="input w-full" autoComplete="current-password" placeholder="Account password" value={pw} onChange={(e) => setPw(e.target.value)} />}
        {msg && !msg.ok && <p role="alert" className="text-sm font-bold text-bad">{msg.t}</p>}
        <div className="flex gap-2"><button className="btn flex-1" onClick={() => setConfirm(null)}>Cancel</button>
          <button className="btn btn-gold flex-1" disabled={pending || (confirm === "delete" && !pw)} onClick={() => run(() => (confirm === "delete" ? classDeleteAction(d.id, pw) : leaveClassAction()), confirm === "delete" ? "Class deleted." : "You left the class.", () => { setConfirm(null); router.push("/compete"); })}>{confirm === "delete" ? "Delete" : "Exit"}</button></div>
      </div></div>}
  </div>);
}

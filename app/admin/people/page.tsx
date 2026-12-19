import { requireUser } from "@/lib/session";
import { AForm, F } from "@/components/AdminForm";
import { createInvite, toggleInvite, setRole, setUserStatus, removeFromClass, resetUser } from "../actions";

export const metadata = { title: "People & invites" };
const ROLES = ["editor", "moderator", "admin", "super_admin"];
export default async function People() {
  const { sb, user, isAdmin, roles } = await requireUser();
  if (!isAdmin) return <div className="card">Administrators only.</div>;
  const isSuper = roles.includes("super_admin");
  const [{ data: people }, { data: roleRows }, { data: invites }, { data: cohorts }] = await Promise.all([
    sb.from("profiles").select("id,display_name,status,cohort_id,created_at").order("created_at", { ascending: false }).limit(200),
    sb.from("user_roles").select("user_id,role"), sb.from("invite_codes").select("*").order("created_at", { ascending: false }), sb.from("cohorts").select("id,name")]);
  return (<>
    <h1 className="text-2xl font-black">People &amp; invites</h1>
    <section className="card space-y-3"><h2 className="font-black">Invite codes</h2>
      <AForm action={createInvite} submit="Create code" className="grid sm:grid-cols-4 gap-3 items-end">
        <div><label className="label" htmlFor="cohort_id">Cohort</label><select id="cohort_id" name="cohort_id" className="input">{cohorts?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <F label="Code (blank = random)" name="code" /><F label="Max uses (0 = unlimited)" name="max_uses" type="number" defaultValue={0} /></AForm>
      <ul className="divide-y divide-line text-sm">{invites?.map((i) => (
        <li key={i.id} className="py-2 flex items-center justify-between gap-2"><span><b className="font-mono tracking-wider">{i.code}</b> · used {i.uses}{i.max_uses ? `/${i.max_uses}` : ""} · {i.active ? "active" : "disabled"}</span>
          <form action={toggleInvite}><input type="hidden" name="id" value={i.id} /><input type="hidden" name="active" value={String(!i.active)} /><button className="btn !min-h-9 !py-1">{i.active ? "Disable" : "Enable"}</button></form></li>))}
        {!invites?.length && <li className="py-2 text-muted">No invite codes yet.</li>}</ul></section>
    <section className="card space-y-2"><h2 className="font-black">Users ({people?.length ?? 0})</h2>
      <p className="text-xs text-muted">Display names only; emails are never shown here. Admin and super-admin roles can only be granted by a super admin. You cannot change your own roles.</p>
      <ul className="divide-y divide-line text-sm">{people?.map((p) => { const mine = (roleRows ?? []).filter((r) => r.user_id === p.id).map((r) => r.role as string); return (
        <li key={p.id} className="py-3 space-y-2"><div className="flex flex-wrap items-center justify-between gap-2"><span className="font-bold">{p.display_name} {p.id === user.id && "(you)"}</span>
          <span className="flex flex-wrap gap-1">{mine.map((r) => <span key={r} className="chip">{r}</span>)}{p.status === "suspended" && <span className="chip !bg-bad-soft !text-bad">suspended</span>}{p.cohort_id && <span className="chip">{cohorts?.find((c) => c.id === p.cohort_id)?.name ?? "In a class"}</span>}</span></div>
          {p.id !== user.id && <div className="flex flex-wrap gap-2">
            {ROLES.filter((r) => isSuper || !r.includes("admin")).map((r) => { const has = mine.includes(r); return (
              <form key={r} action={setRole}><input type="hidden" name="user" value={p.id} /><input type="hidden" name="role" value={r} /><input type="hidden" name="op" value={has ? "revoke" : "grant"} />
                <button className="btn !min-h-8 !py-0.5 text-xs">{has ? "Remove" : "Make"} {r.replace("_", " ")}</button></form>); })}
            {p.cohort_id && <form action={removeFromClass}><input type="hidden" name="user" value={p.id} /><button className="btn !min-h-8 !py-0.5 text-xs">Remove from class</button></form>}
            <details className="w-full"><summary className="btn !min-h-8 !py-0.5 text-xs inline-flex cursor-pointer list-none">Reset progress</summary>
              <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-snow p-2"><span className="text-xs text-muted">Clears this person&apos;s data. It cannot be undone.</span>
                <form action={resetUser}><input type="hidden" name="user" value={p.id} /><input type="hidden" name="what" value="xp" /><button className="btn !min-h-8 !py-0.5 text-xs">Reset XP and streak only</button></form>
                <form action={resetUser}><input type="hidden" name="user" value={p.id} /><input type="hidden" name="what" value="all" /><button className="btn !min-h-8 !py-0.5 text-xs !text-bad">Reset everything</button></form></div></details>
            <form action={setUserStatus}><input type="hidden" name="user" value={p.id} /><input type="hidden" name="status" value={p.status === "active" ? "suspended" : "active"} /><button className="btn !min-h-8 !py-0.5 text-xs">{p.status === "active" ? "Suspend" : "Reactivate"}</button></form></div>}</li>); })}</ul></section></>);
}

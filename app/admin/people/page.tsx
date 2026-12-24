import { requireUser } from "@/lib/session";
import { AForm, F } from "@/components/AdminForm";
import { createInvite, toggleInvite } from "../actions";
import { PeopleManager } from "@/components/PeopleManager";

export const metadata = { title: "People & invites" };
export default async function People() {
  const { sb, user, isAdmin, roles } = await requireUser();
  if (!isAdmin) return <div className="card">Administrators only.</div>;
  const isSuper = roles.includes("super_admin");
  const [{ data: people }, { data: roleRows }, { data: invites }, { data: cohorts }, { data: members }] = await Promise.all([
    sb.from("profiles").select("id,display_name,avatar,status,cohort_id,school,created_at").order("created_at", { ascending: false }).limit(200),
    sb.from("user_roles").select("user_id,role"), sb.from("invite_codes").select("*").order("created_at", { ascending: false }), sb.from("cohorts").select("id,name"), sb.from("class_members").select("user_id,cohort_id")]);
  type PI = { state: string; plan: string | null; ends: string | null; class: boolean; paid_naira: number };
  const plans = (isSuper ? ((await sb.rpc("admin_plans")).data ?? {}) : {}) as Record<string, PI>;   // money is for the super admin only
  const planText = (i?: PI) => {
    if (!i || i.state === "staff") return null;
    const end = i.ends ? new Date(i.ends).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" }) : "";
    const what = i.state === "paid" ? `${(i.plan ?? "").replace(/^./, (c) => c.toUpperCase())} plan until ${end}` : i.state === "trial" ? `Free trial until ${end}` : i.state === "locked" ? "Locked, not paid" : "Free for now";
    return `${what}${i.class ? " · class rate" : ""}${i.paid_naira ? ` · paid N${i.paid_naira.toLocaleString("en-GB")}` : ""}`;
  };
  const contacts = ((await sb.rpc("admin_contacts")).data ?? {}) as Record<string, { email: string | null; phone: string | null }>;
  const cohortName = new Map((cohorts ?? []).map((c) => [c.id as string, c.name as string]));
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
    <section className="space-y-3"><h2 className="font-black">Users ({people?.length ?? 0})</h2>
      <p className="text-xs text-muted font-semibold">Tap a person to manage them. Admin and super-admin roles can only be granted by a super admin.</p>
      <PeopleManager isSuper={isSuper} people={(people ?? []).map((p) => ({ id: p.id, plan: planText(plans[p.id as string]), email: contacts[p.id as string]?.email ?? null, phone: contacts[p.id as string]?.phone ?? null, name: p.display_name as string, avatar: (p as { avatar?: string | null }).avatar ?? null, status: p.status as string, cohort: cohortName.get(p.cohort_id as string) ?? null, roles: (roleRows ?? []).filter((r) => r.user_id === p.id).map((r) => r.role as string), me: p.id === user.id, school: ((p as { school?: string | null }).school ?? null), classes: Array.from(new Set([...(members ?? []).filter((m) => m.user_id === p.id).map((m) => cohortName.get(m.cohort_id as string)), cohortName.get(p.cohort_id as string)].filter(Boolean) as string[])) }))} /></section></>);
}

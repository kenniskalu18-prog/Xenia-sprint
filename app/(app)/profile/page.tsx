import { requireUser } from "@/lib/session";
import { updateProfileAction } from "../actions";
import { signOut } from "../../(auth)/actions";
import { Bee } from "@/components/Bee";
import { Stat } from "@/components/ui";

export const metadata = { title: "Profile" };
export default async function Profile() {
  const { sb, user, profile } = await requireUser();
  const [{ data: stats }, { data: events }, { count }] = await Promise.all([
    sb.rpc("my_stats"), sb.from("xp_events").select("id,amount,reason,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(15),
    sb.from("user_achievements").select("code", { count: "exact", head: true })]);
  const s = stats as { total_xp: number; current_streak: number; best_streak: number };
  return (<>
    <div className="flex items-center gap-3"><Bee pose="welcome" size={64} /><div><h1 className="text-2xl font-black">{profile.display_name}</h1><p className="text-sm text-muted">Only your display name is visible to classmates.</p></div></div>
    <div className="grid grid-cols-4 gap-2"><Stat label="Total XP" value={s?.total_xp ?? 0} /><Stat label="Streak" value={s?.current_streak ?? 0} /><Stat label="Best" value={s?.best_streak ?? 0} /><Stat label="Badges" value={count ?? 0} /></div>
    <form action={updateProfileAction} className="card space-y-3"><h2 className="font-black">Settings</h2>
      <div><label className="label" htmlFor="name">Display name</label><input id="name" name="name" defaultValue={profile.display_name} minLength={2} maxLength={40} required className="input" /></div>
      <div><label className="label" htmlFor="goal">Daily goal (lessons)</label>
        <select id="goal" name="goal" defaultValue={profile.daily_goal_lessons} className="input">{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}</select></div>
      <label className="flex items-center gap-3"><input type="checkbox" name="visible" defaultChecked={profile.show_on_leaderboards} className="size-5 accent-black" /> Show me on class leaderboards</label>
      <button className="btn btn-gold">Save changes</button></form>
    <section className="card"><h2 className="font-black mb-2">Recent XP</h2>
      {events?.length ? <ul className="divide-y divide-line text-sm">{events.map((e) => (
        <li key={e.id} className="flex justify-between py-1.5"><span>{e.reason.replaceAll("_", " ")}</span><span className="font-bold">+{e.amount} XP <span className="text-muted font-normal">{new Date(e.created_at).toLocaleDateString("en-GB")}</span></span></li>))}</ul>
        : <p className="text-sm text-muted">No XP yet. Complete a lesson to start your ledger.</p>}</section>
    <form action={signOut}><button className="btn w-full">Sign out</button></form>
  </>);
}

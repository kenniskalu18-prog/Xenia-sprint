import { requireUser } from "@/lib/session";
import { AForm, F } from "@/components/AdminForm";
import { saveSettings } from "../actions";

export const metadata = { title: "Settings" };
export default async function Settings() {
  const { sb, isAdmin } = await requireUser();
  if (!isAdmin) return <div className="card">Administrators only.</div>;
  const { data } = await sb.from("app_settings").select("*").single();
  const r = (data?.xp_rules ?? {}) as Record<string, number>;
  return (<><h1 className="text-2xl font-black">Settings</h1>
    <section className="card space-y-2"><h2 className="font-black">XP rules</h2><p className="text-sm text-muted">XP rewards learning events once each (first completion only). Changes apply to future awards; past ledger entries are never edited.</p>
      <AForm action={saveSettings}><div className="grid sm:grid-cols-3 gap-3">
        {[["lesson_complete", "Complete a lesson"], ["correct_answer", "Correct answer (first time seen)"], ["quiz_complete", "Quiz completion bonus"], ["perfect_quiz", "Perfect first-attempt quiz"], ["unit_complete", "Complete a unit"]].map(([k, l]) => <F key={k} label={l} name={k} type="number" min={0} defaultValue={r[k]} />)}
        <F label="Early Start before hour (0-23)" name="early_start_hour" type="number" min={0} max={23} defaultValue={data?.early_start_hour} /></div></AForm></section>
    <section className="card text-sm"><b>Timezone:</b> {data?.timezone} (day and week boundaries; weeks run Monday to Sunday). <b>Monthly prize cap:</b> ₦{data?.monthly_prize_cap_ngn} (fixed in the database).</section></>);
}

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { loadJupeb } from "../../(app)/level/load";

export const metadata = { title: "Levels" };
export const dynamic = "force-dynamic";
export const maxDuration = 300;

type Level = { id: string; title: string; open: boolean; subjects: number; modules: number; lessons: number };
const back = (problem?: string | null) => redirect(problem ? `/admin/levels?problem=${encodeURIComponent(problem)}` : "/admin/levels");

/** Switches your own account to a level, then shows it: to manage its subjects, or as a learner sees it. */
async function go(form: FormData) {
  "use server";
  const { sb } = await requireUser();
  const { error } = await sb.rpc("set_track", { p_track: String(form.get("level")) });
  if (error) back(error.message);
  revalidatePath("/", "layout");
  redirect(form.get("to") === "learn" ? "/learn" : "/admin/content?tab=live");
}
async function load() {
  "use server";
  const { sb } = await requireUser();
  const { data: admin } = await sb.rpc("is_admin");
  if (!admin) return;
  const { error } = await sb.rpc("set_track", { p_track: "jupeb" });
  const problem = error ? error.message : await loadJupeb(sb);
  revalidatePath("/", "layout");
  back(problem);
}
async function add(form: FormData) {
  "use server";
  const { sb } = await requireUser();
  const { error } = await sb.rpc("admin_level_add", { p_title: String(form.get("title") ?? "") });
  revalidatePath("/admin", "layout"); back(error?.message);
}
async function setOpen(form: FormData) {
  "use server";
  const { sb } = await requireUser();
  const { error } = await sb.rpc("admin_level_open", { p_id: String(form.get("level")), p_open: form.get("open") === "1" });
  revalidatePath("/", "layout"); back(error?.message);
}

export default async function Levels({ searchParams }: { searchParams: Promise<{ problem?: string }> }) {
  const { sb, user, isAdmin } = await requireUser();
  if (!isAdmin) redirect("/admin");
  const [{ data }, { data: me }, { problem }] = await Promise.all([sb.rpc("admin_levels"), sb.from("profiles").select("track").eq("id", user.id).single(), searchParams]);
  const levels = (data as Level[] | null) ?? [];
  return (<>
    <h1 className="text-2xl font-black">Levels</h1>
    {problem && <p role="alert" className="card font-black text-bad">Stopped: {problem}</p>}
    {levels.map((l) => (
      <section key={l.id} className="card space-y-3" aria-label={l.title}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0"><h2 className="text-lg font-black">{l.title}</h2>
            <p className="text-sm font-bold text-muted">{l.subjects} subjects · {l.modules} modules · {l.lessons} lessons live</p></div>
          <span className="chip shrink-0">{l.open ? "Everyone" : "Admins only"}</span>
        </div>
        {l.id === "jupeb" && <form action={load} className="space-y-1">
          <button className="w-full rounded-2xl bg-gold px-4 py-3 font-black text-black">{l.lessons ? "ADD ANYTHING MISSING" : "LOAD AND PUBLISH JUPEB"}</button>
          <p className="text-sm font-bold text-muted">Takes about a minute. Stay on this page until it finishes.</p></form>}
        <form action={go} className="flex flex-wrap gap-2"><input type="hidden" name="level" value={l.id} />
          <button className="adm-btn" name="to" value="content">Manage subjects</button>
          <button className="adm-btn" name="to" value="learn">See it as a learner</button>
          {me?.track === l.id && <span className="self-center text-xs font-black text-muted">You are on this level</span>}
        </form>
        {l.id !== "mbbs" && <details><summary className="cursor-pointer text-sm font-black">{l.open ? "Hide from learners" : "Open to everyone"}</summary>
          <form action={setOpen} className="mt-2 space-y-2"><input type="hidden" name="level" value={l.id} /><input type="hidden" name="open" value={l.open ? "0" : "1"} />
            <p className="text-sm font-bold text-muted">{l.open ? "Learners will no longer be able to pick this level." : "Every learner will be able to pick this level. Check its lessons first."}</p>
            <button className="adm-btn">{l.open ? "Yes, hide it" : "Yes, open it"}</button></form></details>}
      </section>))}
    <form action={add} className="card space-y-2">
      <label htmlFor="level-title" className="block font-black">Add a new level</label>
      <div className="flex gap-2"><input id="level-title" name="title" required minLength={2} placeholder="e.g. 100 Level" className="min-w-0 flex-1 rounded-xl border-2 border-line bg-paper px-3 py-2 text-sm font-bold text-ink placeholder:text-muted" />
        <button className="adm-btn">Add</button></div>
      <p className="text-sm font-bold text-muted">A new level starts hidden. Open it here, then add its subjects with Manage subjects.</p>
    </form>
  </>);
}

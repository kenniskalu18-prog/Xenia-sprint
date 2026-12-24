import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { loadJupeb } from "./load";

export const metadata = { title: "My level" };
export const maxDuration = 300;

async function choose(form: FormData) {
  "use server";
  const { sb } = await requireUser();
  const { error } = await sb.rpc("set_track", { p_track: String(form.get("track")) });
  if (!error) { revalidatePath("/", "layout"); redirect("/learn"); }
}

async function load() {
  "use server";
  const { sb } = await requireUser();
  const { data: admin } = await sb.rpc("is_admin");
  if (!admin) return;
  // New lessons are only visible from inside their own level, so switch there first.
  const { error } = await sb.rpc("set_track", { p_track: "jupeb" });
  const problem = error ? error.message : await loadJupeb(sb);
  revalidatePath("/", "layout");
  redirect(problem ? `/level?problem=${encodeURIComponent(problem)}` : "/learn");
}

export default async function Level({ searchParams }: { searchParams: Promise<{ problem?: string }> }) {
  const { sb, user } = await requireUser();
  // The database only returns levels this account may use; hidden ones reach admins alone.
  const [{ data: tracks }, { data: me }] = await Promise.all([
    sb.from("tracks").select("id,title,open").order("position"),
    sb.from("profiles").select("track").eq("id", user.id).single(),
  ]);
  const [{ data: admin }, { problem }] = await Promise.all([sb.rpc("is_admin"), searchParams]);
  return (
    <div className="max-w-xl mx-auto -mt-4 pb-4">
      <header className="set-top"><h1>My level</h1><Link href="/settings" className="set-done">DONE</Link></header>
      <form action={choose} className="space-y-3 pt-5">
        {(tracks ?? []).map((t) => (
          <button key={t.id} name="track" value={t.id} className="set-card w-full flex items-center gap-3 text-left" aria-current={me?.track === t.id}>
            <span className="flex-1 min-w-0"><span className="block font-black">{t.title}</span>{!t.open && <span className="block text-sm font-bold opacity-60">Only you can see this</span>}</span>
            {me?.track === t.id && <span className="rounded-full bg-gold-soft px-3 py-1 text-xs font-black text-gold-deep">Current</span>}
          </button>
        ))}
        <p className="px-1 text-sm font-bold opacity-60">Each level keeps its own lessons and progress. Your plan, friends and streak stay with you.</p>
      </form>
      {admin && (
        <form action={load} className="pt-5 space-y-2">
          <button className="w-full rounded-2xl bg-gold px-4 py-4 font-black text-black">LOAD AND PUBLISH JUPEB</button>
          <p className="px-1 text-sm font-bold opacity-60">Adds Biology, Chemistry, Physics and Mathematics from the textbooks. Takes about a minute. Tapping again only adds what is missing.</p>
          {problem && <p role="alert" className="px-1 text-sm font-black text-red-600">Stopped: {problem}</p>}
        </form>
      )}
    </div>
  );
}

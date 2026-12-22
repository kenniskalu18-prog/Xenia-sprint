import { requireUser } from "@/lib/session";
import { loadLearn, nextLesson } from "@/lib/learn";
import { FriendsClient, type Resume } from "@/components/FriendsClient";

export const metadata = { title: "Friends" };
export const dynamic = "force-dynamic";
export default async function Friends() {
  const { sb, profile } = await requireUser();
  const { data: uname } = await sb.rpc("ensure_username");
  const [{ data: sug }, { data: feed }, { data: fing }, { data: fers }] = await Promise.all([sb.rpc("suggest_people"), sb.rpc("friend_feed"), sb.rpc("follow_list", { p_kind: "following" }), sb.rpc("follow_list", { p_kind: "followers" })]);
  const resume: Resume[] = [];
  const thumbOf = (t: string | null | undefined) => (t && /^[a-z0-9-]{1,80}$/.test(t) && !/^(e|p|fc|mod)-/.test(t) ? `/media/${t}` : undefined);
  // A quiz you are part-way through (some answered, not all), from any module. If there is none, offer the next quiz on your path instead.
  const { data: qs } = await sb.from("quiz_sessions").select("lesson_id,qids,answers,updated_at").eq("user_id", profile.id).order("updated_at", { ascending: false }).limit(30);
  const part = (qs ?? []).map((q) => { const total = (q.qids as string[] | null)?.length ?? 0; const done = Array.isArray(q.answers) ? q.answers.length : Object.keys((q.answers as object) ?? {}).length; return { q, total, done }; }).find((r) => r.total > 0 && r.done > 0 && r.done < r.total);
  if (part) {
    const { data: ls } = await sb.from("lessons").select("title,thumb").eq("id", part.q.lesson_id).maybeSingle();
    const pct = Math.max(1, Math.min(99, Math.round((part.done / part.total) * 100)));
    resume.push({ tag: "QUIZ", text: `You are ${pct}% through "${ls?.title ?? "a quiz"}". Pick it up and finish your quiz.`, cta: "FINISH MY QUIZ", href: `/lesson/${part.q.lesson_id}`, c: "stetho", tone: "--color-bad", img: thumbOf(ls?.thumb as string | null), imgAlt: ls?.title ?? "" });
  } else {
    const { courses, doneIds } = await loadLearn(sb, profile.id);
    const cs = [...courses].sort((a, b) => Number(b.enrolled) - Number(a.enrolled));
    for (const c of cs) { const nx = nextLesson(c, doneIds); if (!nx) continue;
      resume.push({ tag: "QUIZ", text: `Your next quiz is "${nx.title}". Start it now.`, cta: "START MY QUIZ", href: `/lesson/${nx.id}`, c: "stetho", tone: "--color-bad", img: thumbOf(nx.thumb), imgAlt: nx.title }); break; }
  }
  const { data: lp } = await sb.from("library_progress").select("item_key,module_code,created_at").eq("user_id", profile.id).order("created_at", { ascending: false }).limit(1);
  if (lp?.[0]) { const k = lp[0].item_key as string; const kind = /^(video|yt)/i.test(k) ? "video" : "slides"; const rid = k.replace(/^(video|slides|yt)-/i, ""); const img = kind === "video" ? `https://i.ytimg.com/vi/${rid}/mqdefault.jpg` : rid.startsWith("own-") ? `/own/${rid.replace(/^own-/, "")}.jpg` : `/api/thumb/${rid}`;
    resume.push({ tag: kind === "video" ? "VIDEO" : "SLIDES", text: `You were studying ${lp[0].module_code} ${kind === "video" ? "videos" : "slides"} before. Pick up where you left off.`, cta: kind === "video" ? "FINISH MY VIDEO" : "CONTINUE READING", href: `/library/${encodeURIComponent(lp[0].module_code as string)}`, c: "optic", tone: "--color-info", img }); }
  resume.push({ tag: "STREAK", text: "Complete your streak today. One finished lesson or reviewed lesson keeps it alive, or starts a new one if you have not begun.", cta: "DO TODAY'S LESSON", href: "/learn", c: "mito", tone: "--color-bad" });
  resume.push({ tag: "FLASHCARDS", text: "Complete your flashcards. A few minutes of cards today keeps the answers fresh.", cta: "COMPLETE MY FLASHCARDS", href: "/flashcards", c: "lungo", tone: "--color-ok" });
  return <FriendsClient resume={resume} me={{ username: (uname as string) ?? "", name: profile.display_name, avatar: profile.avatar }} suggestions={(sug as never) ?? []} feed={(feed as never) ?? []} following={(fing as never) ?? []} followers={(fers as never) ?? []} />;
}

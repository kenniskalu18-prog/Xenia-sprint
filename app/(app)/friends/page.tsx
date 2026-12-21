import { requireUser } from "@/lib/session";
import { FriendsClient, type Resume } from "@/components/FriendsClient";

export const metadata = { title: "Friends" };
export const dynamic = "force-dynamic";
export default async function Friends() {
  const { sb, profile } = await requireUser();
  const { data: uname } = await sb.rpc("ensure_username");
  const [{ data: sug }, { data: feed }, { data: fing }, { data: fers }] = await Promise.all([sb.rpc("suggest_people"), sb.rpc("friend_feed"), sb.rpc("follow_list", { p_kind: "following" }), sb.rpc("follow_list", { p_kind: "followers" })]);
  const resume: Resume[] = [];
  resume.push({ tag: "SHOP", text: "Out of hearts or want double XP? Buy diamonds in the shop and keep studying.", cta: "BUY DIAMONDS", href: "/shop", c: "nephra", tone: "--color-info" });
  const { data: qs } = await sb.from("quiz_sessions").select("lesson_id,qids,answers,updated_at").eq("user_id", profile.id).order("updated_at", { ascending: false }).limit(1);
  const q = qs?.[0];
  if (q) {
    const total = (q.qids as string[] | null)?.length ?? 0; const done = Array.isArray(q.answers) ? q.answers.length : Object.keys((q.answers as object) ?? {}).length;
    const { data: ls } = await sb.from("lessons").select("title,thumb").eq("id", q.lesson_id).maybeSingle();
    if (total > 0 && done < total) { const left = Math.max(1, Math.round(((total - done) / total) * 100));
      resume.push({ tag: "QUIZ", text: `You were on "${ls?.title ?? "a quiz"}". You are ${left}% from finishing it, so finish your quiz.`, cta: "FINISH MY QUIZ", href: `/lesson/${q.lesson_id}`, c: "stetho", tone: "--color-bad", img: (ls?.thumb as string | null) || undefined, imgAlt: ls?.title ?? "" }); }
  }
  const { data: lp } = await sb.from("library_progress").select("item_key,module_code,created_at").eq("user_id", profile.id).order("created_at", { ascending: false }).limit(1);
  if (lp?.[0]) { const k = lp[0].item_key as string; const kind = /^(video|yt)/i.test(k) ? "video" : "slides"; const rid = k.replace(/^(video|slides|yt)-/i, ""); const img = kind === "video" ? `https://i.ytimg.com/vi/${rid}/mqdefault.jpg` : rid.startsWith("own-") ? `/own/${rid.replace(/^own-/, "")}.jpg` : `/api/thumb/${rid}`;
    resume.push({ tag: kind === "video" ? "VIDEO" : "SLIDES", text: `You were studying ${lp[0].module_code} ${kind === "video" ? "videos" : "slides"} before. Pick up where you left off.`, cta: kind === "video" ? "FINISH MY VIDEO" : "CONTINUE READING", href: `/library/${encodeURIComponent(lp[0].module_code as string)}`, c: "optic", tone: "--color-info", img }); }
  resume.push({ tag: "STREAK", text: "Complete your streak today. One finished lesson or reviewed lesson keeps it alive, or starts a new one if you have not begun.", cta: "DO TODAY'S LESSON", href: "/learn", c: "mito", tone: "--color-bad" });
  resume.push({ tag: "FLASHCARDS", text: "Complete your flashcards. A few minutes of cards today keeps the answers fresh.", cta: "COMPLETE MY FLASHCARDS", href: "/flashcards", c: "lungo", tone: "--color-ok" });
  return <FriendsClient resume={resume} me={{ username: (uname as string) ?? "", name: profile.display_name, avatar: profile.avatar }} suggestions={(sug as never) ?? []} feed={(feed as never) ?? []} following={(fing as never) ?? []} followers={(fers as never) ?? []} />;
}

import Link from "next/link";
import { requireUser } from "@/lib/session";
import { PartQuiz } from "./quiz";
import type { SecQ } from "@/components/Sections";

type SP = { part?: string; t?: string; lv?: string; ty?: string; n?: string; s?: string };
const UUID = /^[0-9a-f-]{36}$/i;

export default async function PartQuizPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const { sb } = await requireUser();
  let qs: SecQ[] = []; let title = "Quiz"; let count = 10;
  if (sp.t) {
    const ids = sp.t.split(",").filter((x) => UUID.test(x)).slice(0, 40);
    const lv = ["mixed", "easy", "medium", "hard"].includes(sp.lv ?? "") ? sp.lv! : "mixed";
    const ty = ["all", "diagrams", "clinical"].includes(sp.ty ?? "") ? sp.ty! : "all";
    const n = Math.max(1, Math.min(100, Number(sp.n) || 20));
    const { data } = ids.length ? await sb.rpc("topic_quiz", { p_topics: ids, p_level: lv, p_type: ty, p_n: n }) : { data: [] };
    qs = (data as SecQ[] | null) ?? []; count = n;
    const { data: names } = ids.length ? await sb.from("quiz_topics").select("name").in("id", ids) : { data: [] };
    title = (names ?? []).length > 2 ? `${names![0].name} and ${names!.length - 1} more` : (names ?? []).map((x) => x.name).join(" and ") || "Quiz";
  } else {
    const key = (sp.part ?? "").toLowerCase().replace(/[^a-z0-9-]/g, "");
    const { data } = key ? await sb.from("questions").select("id,stem,image,kind,qtype,payload,time_limit,question_options(id,text,position)").contains("parts", [key]).is("model3d", null).limit(60) : { data: [] };
    qs = (data ?? []).map((q) => ({ id: q.id, stem: q.stem, image: q.image, kind: q.kind, qtype: q.qtype, payload: q.payload, options: [...(q.question_options ?? [])].sort((a, b) => a.position - b.position) }));
    title = `${key.replace(/-/g, " ") || "Part"} quiz`; count = 10;
  }
  if (qs.length === 0) return (<div className="space-y-4"><Link href="/atlas" className="text-sm font-black text-info">‹ Back to the Atlas</Link><p className="text-muted font-bold">No questions match yet.</p></div>);
  const secs = [0, 15, 20, 30, 45, 60].includes(Number(sp.s)) ? Number(sp.s) : 0;
  return <PartQuiz qs={qs} count={count} title={title} timed={secs > 0} limit={secs || 20} />;
}

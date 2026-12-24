import Link from "next/link";
import { requireUser } from "@/lib/session";
import { PartQuiz } from "../../../atlas/quiz/quiz";
import { LinkQuiz } from "@/components/LinkQuiz";
import type { SecQ } from "@/components/Sections";

type SP = { st?: string; resume?: string; l?: string; lv?: string; ty?: string; n?: string; o?: string; s?: string; sc?: string; by?: string; x?: string };
const UUID = /^[0-9a-f-]{36}$/i;

export default async function BlitzPlay({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<SP> }) {
  const code = decodeURIComponent((await params).code);
  const sp = await searchParams;
  const { sb } = await requireUser();
  const ids = (sp.l ?? "").split(",").filter((x) => UUID.test(x)).slice(0, 80);
  const lv = ["mixed", "easy", "medium", "hard"].includes(sp.lv ?? "") ? sp.lv! : "mixed";
  const ty = ["all", "diagrams", "clinical"].includes(sp.ty ?? "") ? sp.ty! : "all";
  const okT = ["mcq", "multi", "tfset", "match", "type", "fill", "order", "sort", "explain"]; const sts = (sp.st ?? "all").split(",").filter((x) => okT.includes(x)); const st = sp.st && sp.st !== "all" && sts.length ? sts.join(",") : "all";
  const o = sp.o === "map" ? "map" : "random";
  const n = Math.max(1, Math.min(100, Number(sp.n) || 20));
  const secs = Math.max(0, Math.min(120, Number(sp.s) || 0));
  if (sp.resume === "1") return <PartQuiz qs={[]} count={0} title={code === "all" ? "Blitz" : `Blitz, ${code}`} leave={code === "all" ? "/library?tab=quiz" : `/blitz/${encodeURIComponent(code)}`} saveKey={`blitz:${code}`} resume />;
  const { data } = ids.length ? await sb.rpc("blitz_quiz", { p_lessons: ids, p_level: lv, p_type: ty, p_n: o === "random" ? Math.min(100, n * 4) : n, p_order: o, p_style: st }) : { data: [] };
  const raw = (data as SecQ[] | null) ?? [];
  // Rotate the question styles: one of each style in turn before any style comes round again.
  const rotate = (list: SecQ[]) => {
    const by = new Map<string, SecQ[]>();
    for (const q of list) { const k = q.qtype || "mcq"; if (!by.has(k)) by.set(k, []); by.get(k)!.push(q); }
    const lanes = [...by.values()].sort(() => Math.random() - 0.5); const out: SecQ[] = [];
    while (out.length < n && lanes.some((l) => l.length)) for (const l of lanes) { const q = l.shift(); if (q && out.length < n) out.push(q); }
    return out;
  };
  const qs = o === "random" ? rotate(raw) : raw.slice(0, n);
  const back = code === "all" ? "/library?tab=quiz" : `/blitz/${encodeURIComponent(code)}`;
  if (qs.length === 0) return (<div className="space-y-4"><Link href={back} className="text-sm font-black text-info">‹ Back to Blitz</Link><p className="text-muted font-bold">No questions match yet.</p></div>);
  const exam = sp.x === "1";
  const common = { exam, qs, count: qs.length, title: exam ? "Exam" : code === "all" ? "Blitz" : `Blitz, ${code}`, timed: exam || secs > 0, limit: secs || (exam ? 45 : 20), leave: back, ordered: o === "map", saveKey: `blitz:${code}` };
  if (sp.sc && /^[A-Z0-9]{4,10}$/.test(sp.sc)) return <LinkQuiz code={sp.sc} by={sp.by ? sp.by.slice(0, 60) : null} {...common} />;
  return <PartQuiz {...common} />;
}

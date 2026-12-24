import { requireUser, getHearts } from "@/lib/session";
import { PracticeFlow, type PQ } from "./runner";

export default async function PracticePage() {
  const { sb } = await requireUser();
  const hearts = await getHearts();
  const { data: access } = await sb.rpc("has_access");
  const [{ data: qs }, { data: prog }] = await Promise.all([sb.rpc("practice_questions", { p_n: 10 }), sb.rpc("practice_progress")]);
  return <PracticeFlow free={access === false} questions={(qs as PQ[] | null) ?? []} hearts={hearts.hearts} progress={(prog as { correct: number; asked: number } | null) ?? { correct: 0, asked: 0 }} />;
}

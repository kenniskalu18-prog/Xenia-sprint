import { requireUser } from "@/lib/session";
import { SuggestionsReview, type Item, type Les } from "@/components/SuggestionsReview";

export const metadata = { title: "Student questions" };
export const dynamic = "force-dynamic";
export default async function Suggestions() {
  const { sb } = await requireUser();
  const { data, error } = await sb.rpc("admin_submissions");
  const d = (data ?? { items: [], lessons: [] }) as { items: Item[]; lessons: Les[] };
  return (<>
    <h1 className="text-2xl font-black">Student questions</h1>
    <p className="text-sm text-muted font-semibold">Questions students made from their own text and suggested for the shared bank. They were written by software from the student&apos;s paste, so read each one. Each one is already matched to a module and topic, and ones that fit none were left out. Tick the good ones and add them. They go live straight away, labelled as AI-written practice questions.</p>
    {error && <p className="text-bad font-bold">Could not load: {error.message}</p>}
    <SuggestionsReview items={d.items} />
  </>);
}

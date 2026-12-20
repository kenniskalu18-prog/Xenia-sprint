import { requireUser } from "@/lib/session";
import { MyTexts } from "@/components/MyTexts";

export const metadata = { title: "My texts and notes" };
export const dynamic = "force-dynamic";
export default async function Mine() {
  const { sb, user } = await requireUser();
  const [{ data: sets }, { data: notes }, { data: mods }] = await Promise.all([
    sb.from("text_sets").select("id,title,module_code,qs,cards").eq("owner", user.id).order("created_at", { ascending: false }),
    sb.from("notes").select("id,title").eq("user_id", user.id).order("updated_at", { ascending: false }).limit(100),
    sb.from("modules").select("code,title").order("position"),
  ]);
  return <MyTexts sets={(sets ?? []).map((s) => ({ id: s.id as string, title: s.title as string, module_code: s.module_code as string | null, nq: (s.qs as unknown[]).length, nc: (s.cards as unknown[]).length }))} notes={(notes ?? []) as { id: string; title: string }[]} mods={(mods ?? []) as { code: string; title: string }[]} />;
}

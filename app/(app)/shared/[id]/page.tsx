import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { SharedView } from "@/components/SharedView";

export const metadata = { title: "Sent to you" };

export default async function SharedPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { sb, profile } = await requireUser();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data } = await sb.rpc("shared_get", { p_id: id });
  if (!data) notFound();
  return <SharedView item={data as never} userId={profile.id} />;
}

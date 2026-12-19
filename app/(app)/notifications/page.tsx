import { requireUser } from "@/lib/session";
import { MarkRead } from "@/components/MarkRead";
import { NotificationList } from "@/components/NotificationList";

export const metadata = { title: "Notifications" };
export const dynamic = "force-dynamic";

export default async function Notifications() {
  const { sb } = await requireUser();
  const { data: reqs } = await sb.rpc("my_pending_requests");
  return (<>
    <MarkRead />
    <h1 className="text-2xl font-black">Notifications</h1>
    <NotificationList pendingIds={((reqs ?? []) as { id: string }[]).map((r) => r.id)} />
  </>);
}

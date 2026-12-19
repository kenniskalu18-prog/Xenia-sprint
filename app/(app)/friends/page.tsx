import { requireUser } from "@/lib/session";
import { FriendsClient } from "@/components/FriendsClient";

export const metadata = { title: "Friends" };
export const dynamic = "force-dynamic";
export default async function Friends() {
  const { sb, profile } = await requireUser();
  const { data: uname } = await sb.rpc("ensure_username");
  const [{ data: sug }, { data: feed }, { data: fing }, { data: fers }] = await Promise.all([sb.rpc("suggest_people"), sb.rpc("friend_feed"), sb.rpc("follow_list", { p_kind: "following" }), sb.rpc("follow_list", { p_kind: "followers" })]);
  return <FriendsClient me={{ username: (uname as string) ?? "", name: profile.display_name, avatar: profile.avatar }} suggestions={(sug as never) ?? []} feed={(feed as never) ?? []} following={(fing as never) ?? []} followers={(fers as never) ?? []} />;
}

import { requireUser } from "@/lib/session";
import { LobbyRoom } from "@/components/LobbyRoom";

export const metadata = { title: "Lobby" };
export default async function Room({ params }: { params: Promise<{ code: string }> }) {
  await requireUser(); const { code } = await params;
  return <LobbyRoom code={code.toUpperCase().slice(0, 8)} />;
}

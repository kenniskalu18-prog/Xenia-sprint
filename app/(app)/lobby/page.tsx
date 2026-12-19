import { requireUser } from "@/lib/session";
import { LobbyHome } from "@/components/LobbyHome";

export const metadata = { title: "Play with friends" };
export default async function Lobby() { await requireUser(); return <LobbyHome />; }

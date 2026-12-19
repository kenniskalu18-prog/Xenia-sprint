import { requireUser } from "@/lib/session";
import { MatchGame } from "@/components/MatchGame";

export const metadata = { title: "Match Madness" };
export default async function Match() {
  await requireUser();
  return <MatchGame />;
}

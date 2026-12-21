import { requireUser } from "@/lib/session";
import { SharedTimetables } from "@/components/SharedTimetables";

export const metadata = { title: "Shared timetables" };
export default async function SharedPage({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const { profile } = await requireUser();
  const { code } = await searchParams;
  return <SharedTimetables userId={profile.id} initialCode={(code ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8)} />;
}

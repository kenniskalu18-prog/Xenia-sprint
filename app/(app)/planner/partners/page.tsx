import { requireUser } from "@/lib/session";
import { PartnersView } from "@/components/PartnersView";

export const metadata = { title: "Reading partners" };
export default async function PartnersPage() {
  const { profile } = await requireUser();
  return <PartnersView userId={profile.id} />;
}

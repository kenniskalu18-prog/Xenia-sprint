import { requireUser } from "@/lib/session";
import { PaidClient } from "@/components/PaidClient";
export const dynamic = "force-dynamic";
export default async function Paid({ searchParams }: { searchParams: Promise<{ ref?: string; reference?: string }> }) {
  await requireUser(); const sp = await searchParams;
  return <PaidClient reference={sp.ref ?? sp.reference ?? ""} />;
}

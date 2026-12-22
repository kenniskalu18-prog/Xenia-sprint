import { requireUser } from "@/lib/session";
import { PlanClient } from "@/components/PlanClient";
import { settleOpen, settlePlan } from "@/lib/pay/planServer";
import type { MyPlan } from "@/lib/pay/plans";

export const metadata = { title: "Plans" };
export const dynamic = "force-dynamic";

export default async function Plans({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { sb, user } = await requireUser();
  const { ref } = await searchParams;
  let paid: string | null = null;
  if (ref && /^xsp_[a-z0-9]{10,64}$/.test(ref)) paid = await settlePlan(ref);   // checked with Paystack, never trusted from the address
  else await settleOpen(user.id);   // paid but never came back
  const { data } = await sb.rpc("my_plan");
  if (!data) return <p className="pt-10 text-center font-bold text-muted">Plans could not be loaded. Try again.</p>;
  return (<>
    <div data-noplay><PlanClient plan={data as MyPlan} paid={paid} /></div>
    <p data-playonly className="pt-10 text-center font-bold text-muted">Plans are not available in this app.</p>
  </>);
}

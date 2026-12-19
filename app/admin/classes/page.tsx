import { requireUser } from "@/lib/session";
import { AdminClasses } from "@/components/AdminClasses";

export const metadata = { title: "Classes" };
export default async function Classes() {
  const { roles } = await requireUser();
  if (!roles.includes("super_admin")) return <div className="card">Super admin only.</div>;
  return (<div className="space-y-3"><header><h1 className="text-2xl font-black">Classes</h1><p className="text-sm font-semibold text-muted">Every class on Xenia Sprint. Open one to see its members and remove anyone causing problems.</p></header><AdminClasses /></div>);
}

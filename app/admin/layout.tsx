import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { Wordmark } from "@/components/Brand";
import { AdminNav } from "@/components/AdminNav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isStaff } = await requireUser();
  if (!isStaff) redirect("/learn");
  return (
    <div className="max-w-5xl mx-auto p-4 pb-10 space-y-4">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0"><Wordmark /><span className="text-xs font-black uppercase tracking-widest text-muted">Admin</span></div>
        <Link href="/learn" className="admin-exit" aria-label="Back to the student view"><span aria-hidden className="set-chev" style={{ rotate: "135deg" }} />Student view</Link>
      </header>
      <AdminNav />
      <main id="main" className="space-y-4">{children}</main>
    </div>
  );
}

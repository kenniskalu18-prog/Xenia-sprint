import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { Wordmark } from "@/components/Brand";

const links = [["/admin", "Overview"], ["/admin/activity", "Activity"], ["/admin/content", "Content"], ["/admin/review", "Review queue"], ["/admin/people", "People & invites"], ["/admin/reports", "Reports"], ["/admin/flags", "Flagged accounts"], ["/admin/announcements", "Announcements"], ["/admin/awards", "Awards"], ["/admin/settings", "Settings"], ["/admin/audit", "Audit log"]];
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isStaff, roles } = await requireUser();
  if (!isStaff) redirect("/learn");
  return (
    <div className="max-w-5xl mx-auto p-4 space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-3"><Wordmark /><span className="chip">Admin console</span></div>
        <div className="flex items-center gap-3 text-sm"><span className="text-muted">Roles: {roles.join(", ")}</span><Link href="/learn" className="btn !min-h-9 !py-1">Student view</Link></div></header>
      <nav aria-label="Admin" className="flex gap-1 overflow-x-auto border-b border-line pb-2">{links.map(([h, l]) => <Link key={h} href={h} className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-bold hover:bg-gold-soft">{l}</Link>)}</nav>
      <main id="main" className="space-y-4">{children}</main>
    </div>
  );
}

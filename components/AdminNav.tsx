"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const GROUPS: { k: string; label: string; items: [string, string][] }[] = [
  { k: "overview", label: "Overview", items: [["/admin", "Overview"]] },
  { k: "content", label: "Content", items: [["/admin/content", "Modules and lessons"], ["/admin/levels", "Levels"], ["/admin/review", "Review queue"], ["/admin/suggestions", "Student questions"]] },
  { k: "people", label: "People", items: [["/admin/people", "Learners and invites"], ["/admin/classes", "Classes"], ["/admin/schools", "Schools"], ["/admin/flags", "Flagged accounts"], ["/admin/phones", "Shared phones"], ["/admin/reports", "Reports"]] },
  { k: "money", label: "Finance", items: [["/admin/wallet", "Wallet"], ["/admin/purchases", "Purchases"]] },
  { k: "community", label: "Community", items: [["/admin/announcements", "Announcements"]] },
  { k: "activity", label: "Activity", items: [["/admin/activity", "Learner activity"], ["/admin/audit", "Audit log"]] },
  { k: "settings", label: "Settings", items: [["/admin/settings", "Settings"]] },
];
const on = (p: string, h: string) => (h === "/admin" ? p === "/admin" : p === h || p.startsWith(h + "/"));

/** Two levels: sections with an underline on the one you are in, then the pages inside it. */
export function AdminNav() {
  const p = usePathname() ?? "";
  const g = GROUPS.find((x) => x.items.some(([h]) => on(p, h))) ?? GROUPS[0];
  return (<div className="space-y-2">
    <nav aria-label="Admin sections" className="admin-tabs">{GROUPS.map((x) => <Link key={x.k} href={x.items[0][0]} aria-current={x.k === g.k ? "page" : undefined} className={x.k === g.k ? "on" : ""}>{x.label}</Link>)}</nav>
    {g.items.length > 1 && <nav aria-label={`${g.label} pages`} className="admin-sub">{g.items.map(([h, l]) => <Link key={h} href={h} aria-current={on(p, h) ? "page" : undefined} className={on(p, h) ? "on" : ""}>{l}</Link>)}</nav>}
  </div>);
}

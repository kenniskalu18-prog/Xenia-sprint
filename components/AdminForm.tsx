"use client";
import { useActionState } from "react";
import { Notice } from "@/components/ui";
import type { R } from "@/app/admin/actions";

export function AForm({ action, children, submit = "Save", className = "space-y-3" }: { action: (s: R, f: FormData) => Promise<R>; children: React.ReactNode; submit?: string; className?: string }) {
  const [state, run, pending] = useActionState(action, undefined);
  return (
    <form action={run} className={className}>
      {children}
      {state?.error && <Notice kind="bad">{state.error}</Notice>}
      {state?.ok && <Notice kind="ok">{state.ok}</Notice>}
      <button className="btn btn-gold" disabled={pending}>{pending ? "Saving…" : submit}</button>
    </form>
  );
}
export function F({ label, name, ...p }: { label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <div><label className="label" htmlFor={name}>{label}</label><input id={name} name={name} className="input" {...p} /></div>;
}
export function StatusButtons({ action, table, id, status, isAdmin, compact = false }: { action: (s: R, f: FormData) => Promise<R>; table: string; id: string; status: string; isAdmin: boolean; compact?: boolean }) {
  const [state, run, pending] = useActionState(action, undefined);
  const next: [string, string][] = isAdmin
    ? status === "draft" ? [["in_review", "Submit for review"], ["published", "Publish"]] : status === "in_review" ? [["approved", "Approve"], ["published", "Approve & publish"], ["draft", "Reject to draft"]]
      : status === "approved" ? [["published", "Publish"], ["draft", "Back to draft"]] : status === "published" ? [["draft", "Unpublish"], ["archived", "Archive"]] : [["draft", "Restore to draft"]]
    : status === "draft" ? [["in_review", "Submit for review"]] : status === "in_review" ? [["draft", "Withdraw"]] : [];
  const good = (v: string) => v === "published" || v === "approved" || v === "in_review";
  const btn = ([v, l]: [string, string]) => <button key={v} name="status" value={v} className={`adm-btn ${good(v) ? "pri" : v === "archived" ? "danger" : ""}`} disabled={pending}>{l}</button>;
  const main = compact ? next.filter(([v]) => good(v)).slice(0, 1) : next;
  const more = compact ? next.filter((x) => !main.includes(x)) : [];
  return (
    <form action={run} className="adm-bar"><input type="hidden" name="table" value={table} /><input type="hidden" name="id" value={id} /><input type="hidden" name="review" value="1" />
      <span className={`adm-state s-${status}`}>{status.replace("_", " ")}</span>
      {main.map(btn)}
      {more.length > 0 && <details className="adm-more"><summary className="adm-btn" aria-label="More actions">More</summary><div className="adm-menu">{more.map(btn)}</div></details>}
      {isAdmin && status === "in_review" && <input name="comment" placeholder="Review comment" className="input !min-h-9 flex-1 min-w-40" aria-label="Review comment" />}
      {state?.error && <span className="text-bad text-sm font-semibold w-full">{state.error}</span>}
    </form>
  );
}

export function ActionButton({ action, id, label, confirm }: { action: (s: R, f: FormData) => Promise<R>; id?: string; label: string; confirm?: string }) {
  const [state, run, pending] = useActionState(action, undefined);
  return (
    <form action={run} onSubmit={(e) => { if (confirm && !window.confirm(confirm)) e.preventDefault(); }} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id ?? ""} />
      <button className="adm-btn pri" disabled={pending}>{pending ? "Working…" : label}</button>
      {state?.ok && <span className="text-ok text-sm font-semibold">{state.ok}</span>}
      {state?.error && <span className="text-bad text-sm font-semibold">{state.error}</span>}
    </form>
  );
}

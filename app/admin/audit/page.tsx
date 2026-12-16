import { requireUser } from "@/lib/session";

export const metadata = { title: "Audit log" };
export default async function Audit() {
  const { sb, isAdmin } = await requireUser();
  if (!isAdmin) return <div className="card">Administrators only.</div>;
  const { data } = await sb.from("audit_logs").select("id,action,entity,entity_id,created_at,actor_id,detail").order("id", { ascending: false }).limit(100);
  return (<><h1 className="text-2xl font-black">Audit log</h1><p className="text-sm text-muted">Status changes, role changes, awards, invites and settings. Entries cannot be edited or deleted.</p>
    <div className="card overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-muted"><th className="p-1">When</th><th>Action</th><th>Entity</th><th>Change</th></tr></thead><tbody>
      {data?.map((a) => { const d = a.detail as { old?: { status?: string; role?: string }; new?: { status?: string; role?: string } }; return (
        <tr key={a.id} className="border-t border-line align-top"><td className="p-1 whitespace-nowrap">{new Date(a.created_at).toLocaleString("en-GB")}</td><td>{a.action}</td><td>{a.entity}</td>
          <td>{d.old?.status || d.new?.status ? `${d.old?.status ?? "–"} → ${d.new?.status ?? "–"}` : d.new?.role || d.old?.role ? `role ${d.new?.role ?? d.old?.role}` : ""}</td></tr>); })}
      {!data?.length && <tr><td className="p-2 text-muted" colSpan={4}>No entries yet.</td></tr>}</tbody></table></div></>);
}

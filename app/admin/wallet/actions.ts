"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";

export async function addExpense(form: FormData) {
  const { sb } = await requireUser();   // the database refuses anyone who is not the super admin
  const label = String(form.get("label") ?? "").trim(); const amount = Math.round(Number(form.get("amount")));
  if (!label || !Number.isFinite(amount) || amount <= 0 || amount > 100000000) return;
  await sb.rpc("admin_expense_add", { p_day: String(form.get("day") || "") || null, p_label: label, p_amount: amount });
  revalidatePath("/admin/wallet", "layout");
}
export async function removeExpense(form: FormData) {
  const { sb } = await requireUser();
  await sb.rpc("admin_expense_remove", { p_id: String(form.get("id") ?? "") });
  revalidatePath("/admin/wallet", "layout");
}

import { cookies } from "next/headers";
import { AuthGate } from "@/components/AuthGate";

export const metadata = { title: "Sign in" };
export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string; device?: string; verify?: string; blocked?: string }> }) {
  const { error, device, verify, blocked } = await searchParams;
  const jar = await cookies();
  const pending = jar.get("xs_verify")?.value;
  const signupPending = jar.get("xs_signup")?.value;
  return <AuthGate pending={pending} signupPending={signupPending} initial={pending || signupPending ? "in" : null} notice={blocked === "limit" ? "This phone already has three accounts, so this one cannot be used on it. Sign in with one of the first three, or ask Xenia Sprint to unblock you." : blocked === "suspended" ? "This account is suspended. Contact Xenia Sprint." : verify ? "Sign in again, then confirm from your email." : device ? "You were signed out because this account was opened on another device. Sign in again to use it here." : error ? "Sign in below to continue. That link was already used, or a newer email replaced it." : undefined} />;
}

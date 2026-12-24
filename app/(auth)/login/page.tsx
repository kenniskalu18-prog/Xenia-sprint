import { cookies } from "next/headers";
import { AuthGate } from "@/components/AuthGate";

export const metadata = { title: "Sign in" };
export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string; device?: string; verify?: string }> }) {
  const { error, device, verify } = await searchParams;
  const pending = (await cookies()).get("xs_verify")?.value;
  return <AuthGate pending={pending} initial={pending ? "in" : null} notice={verify ? "Sign in again, then confirm from your email." : device ? "You were signed out because this account was opened on another device. Sign in again to use it here." : error ? "Sign in below to continue. That link was already used, or a newer email replaced it." : undefined} />;
}

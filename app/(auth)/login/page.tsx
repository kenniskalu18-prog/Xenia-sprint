import { AuthGate } from "@/components/AuthGate";

export const metadata = { title: "Sign in" };
export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string; device?: string; verify?: string }> }) {
  const { error, device, verify } = await searchParams;
  return <AuthGate notice={verify ? "Sign in again, then confirm from your email." : device ? "You were signed out because this account was opened on another device. Sign in again to use it here." : error ? "That confirmation link has expired or was already used. Sign in, or sign up again." : undefined} />;
}

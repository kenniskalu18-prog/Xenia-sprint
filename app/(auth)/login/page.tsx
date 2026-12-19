import { AuthGate } from "@/components/AuthGate";

export const metadata = { title: "Sign in" };
export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <AuthGate notice={error ? "That confirmation link has expired or was already used. Sign in, or sign up again." : undefined} />;
}

import { AuthForm } from "@/components/AuthForm";
import { login } from "../actions";
import { Notice } from "@/components/ui";

export const metadata = { title: "Sign in" };
export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (<>
    <h1 className="text-3xl font-black text-center">Welcome back</h1>
    {error && <Notice kind="bad">That confirmation link has expired or was already used. Sign in, or sign up again.</Notice>}
    <AuthForm action={login} mode="login" />
  </>);
}

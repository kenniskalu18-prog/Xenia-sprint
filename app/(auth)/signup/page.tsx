import { cookies } from "next/headers";
import { AuthGate } from "@/components/AuthGate";

export const metadata = { title: "Create account" };
export default async function Signup() {
  const signupPending = (await cookies()).get("xs_signup")?.value;
  return <AuthGate initial="up" signupPending={signupPending} />;
}

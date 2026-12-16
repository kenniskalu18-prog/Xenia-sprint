import { AuthForm } from "@/components/AuthForm";
import { signup } from "../actions";

export const metadata = { title: "Create account" };
export default function Signup() {
  return (<>
    <h1 className="text-2xl font-black">Join your class</h1>
    <p className="text-sm text-muted">You will need the class invite code from your course team in the next step.</p>
    <AuthForm action={signup} mode="signup" />
  </>);
}

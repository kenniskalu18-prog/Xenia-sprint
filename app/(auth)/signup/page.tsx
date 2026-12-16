import { AuthForm } from "@/components/AuthForm";
import { signup } from "../actions";

export const metadata = { title: "Create account" };
export default function Signup() {
  return (<>
    <h1 className="text-3xl font-black text-center">Create your account</h1>
    <p className="text-sm text-muted text-center font-semibold">Start learning on your own right away. You can join your class later for the class leaderboard.</p>
    <AuthForm action={signup} mode="signup" />
  </>);
}

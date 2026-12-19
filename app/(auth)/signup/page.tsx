import { AuthGate } from "@/components/AuthGate";

export const metadata = { title: "Create account" };
export default function Signup() { return <AuthGate initial="up" />; }

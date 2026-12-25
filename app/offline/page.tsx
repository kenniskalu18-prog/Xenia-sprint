import { redirect } from "next/navigation";

// Offline mode is switched off for now: nobody is taken here.
export const metadata = { title: "Offline mode" };
export default function Offline() { redirect("/learn"); }

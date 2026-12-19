import { requireUser } from "@/lib/session";
import { ShopClient } from "@/components/ShopClient";

export const metadata = { title: "Shop" };
export default async function Shop() { await requireUser(); return <ShopClient />; }

import { PACKS } from "@/lib/pay/packs";
import { payReady } from "@/lib/pay/server";
import { requireUser } from "@/lib/session";
import { ShopClient } from "@/components/ShopClient";

export const metadata = { title: "Shop" };
export default async function Shop() { await requireUser(); return <ShopClient payReady={payReady()} packs={PACKS} />; }

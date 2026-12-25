import { readPrivate } from "@/lib/assets";
import { NextResponse } from "next/server";

// Lesson figures live in /private-assets (not /public) and are only served to signed-in users (proxy.ts gates /media/*).
export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!/^[a-z0-9-]{1,80}$/.test(name)) return new NextResponse("Not found", { status: 404 });
  try {
    const buf = await readPrivate(`lessons/${name}.webp`);
    return new NextResponse(new Uint8Array(buf), { headers: { "Content-Type": "image/webp", "Cache-Control": "private, max-age=86400" } });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}

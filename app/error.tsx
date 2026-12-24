"use client";
import { Bounce } from "@/components/Bounce";
export default function ErrorPage({ error }: { error: Error; reset: () => void }) { return <Bounce error={error} />; }

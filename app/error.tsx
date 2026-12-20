"use client";
import { Bounce } from "@/components/Bounce";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) { return <Bounce retry={reset} />; }

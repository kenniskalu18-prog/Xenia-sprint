"use client";
import { Practice, type SecQ } from "@/components/Sections";
export function PartQuiz({ qs }: { qs: SecQ[] }) { return <div className="themed"><Practice qs={qs} /></div>; }

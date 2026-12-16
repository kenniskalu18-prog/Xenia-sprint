"use client";
import { Practice, type SecQ } from "@/components/Sections";
export function PartQuiz({ qs, count }: { qs: SecQ[]; count: number }) { return <div className="themed"><Practice qs={qs} count={count} /></div>; }

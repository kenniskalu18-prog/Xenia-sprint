"use client";
const PRESETS = [5, 10, 20, 30, 50, 100];

/** How many questions to make: a few quick choices, or type any number from 1 to 100. */
export function CountPicker({ value, onChange, max = 100 }: { value: number; onChange: (n: number) => void; max?: number }) {
  const set = (n: number) => onChange(Math.max(1, Math.min(max, Math.round(n) || 1)));
  return <div className="space-y-2" role="group" aria-label="Number of questions">
    <div className="flex items-center justify-between"><span className="text-sm font-black">How many questions</span>
      <input type="number" inputMode="numeric" min={1} max={max} value={value} onChange={(e) => set(Number(e.target.value))} aria-label="Number of questions" className="input !w-20 text-center font-black" /></div>
    <div className="flex flex-wrap gap-2">{PRESETS.filter((n) => n <= max).map((n) => <button key={n} type="button" onClick={() => set(n)} aria-pressed={value === n} className="rounded-xl border-2 px-3 min-h-10 font-black" style={{ borderColor: value === n ? "var(--color-info)" : "var(--color-line)", background: value === n ? "color-mix(in srgb, var(--color-info) 12%, transparent)" : "transparent" }}>{n}</button>)}</div>
    <input type="range" min={1} max={max} value={value} onChange={(e) => set(Number(e.target.value))} aria-label="Number of questions slider" className="w-full" />
  </div>;
}

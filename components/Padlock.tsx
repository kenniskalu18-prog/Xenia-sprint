export function Padlock({ s = 22 }: { s?: number }) {
  return (<svg width={s} height={s} viewBox="0 0 24 24" aria-hidden className="shrink-0"><rect x="4" y="11" width="16" height="10" rx="3" fill="currentColor" /><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2.6" /></svg>);
}

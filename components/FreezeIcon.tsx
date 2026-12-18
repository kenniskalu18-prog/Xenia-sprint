/** Snowflake used for streak freezes. Colour comes from `currentColor`, so wrap it in a theme colour class. */
export function FreezeIcon({ size = 24, className = "" }: { size?: number; className?: string }) {
  const arm = "M12 2.5v19 M12 6l-2.6-2.1 M12 6l2.6-2.1 M12 18l-2.6 2.1 M12 18l2.6 2.1";
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={arm} />
      <path d={arm} transform="rotate(60 12 12)" />
      <path d={arm} transform="rotate(120 12 12)" />
    </svg>);
}

/** Diamond (gems) and gold coin marks, flat and chunky like the rest of the app. */
export function Gem({ size = 22 }: { size?: number }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
    <path d="M6 3h12l4 6-10 12L2 9z" fill="#3DB8F5" />
    <path d="M6 3h12l4 6H2z" fill="#8FDBFF" />
    <path d="M2 9h20L12 21z" fill="#1F96DB" />
    <path d="M9 9l3 12 3-12-3-6z" fill="#5CC8FA" opacity=".9" />
  </svg>);
}
export function Gold({ size = 22 }: { size?: number }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
    <circle cx="12" cy="12" r="10" fill="#E8A800" />
    <circle cx="12" cy="12" r="8" fill="#FFC800" />
    <path d="M12 6.500l1.600 3.300 3.600.5-2.600 2.500.6 3.600-3.200-1.700-3.200 1.700.6-3.600-2.600-2.500 3.600-.5z" fill="#FFF1A8" />
  </svg>);
}

/** Treasure chest used as a checkpoint decoration on the learning map. Gold + open once the checkpoint is passed. */
export function Chest({ open = false, size = 64 }: { open?: boolean; size?: number }) {
  return (
    <svg width={size} height={size * 0.86} viewBox="0 0 64 55" aria-hidden className="chest">
      <ellipse cx="32" cy="52" rx="24" ry="3.2" fill="#000" opacity=".28" />
      {open ? <>
        <path d="M10 22 L14 4 H50 L54 22 Z" fill="#B97A12" stroke="#7A4A06" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M14 22 L17 8 H47 L50 22 Z" fill="#FFE27A" opacity=".85" />
      </> : <path d="M8 24 V16 C8 8 16 4 32 4 C48 4 56 8 56 16 V24 Z" fill="#E0A21B" stroke="#7A4A06" strokeWidth="2.5" strokeLinejoin="round" />}
      <rect x="8" y="22" width="48" height="26" rx="4" fill="#F2B52A" stroke="#7A4A06" strokeWidth="2.5" />
      <rect x="8" y="22" width="48" height="7" fill="#FFD764" opacity=".7" />
      <rect x="25" y="19" width="14" height="14" rx="3" fill="#8A5A0B" stroke="#5A3604" strokeWidth="2" />
      <circle cx="32" cy="26" r="2.4" fill="#FFE27A" />
      <rect x="14" y="22" width="4" height="26" fill="#B97A12" opacity=".55" /><rect x="46" y="22" width="4" height="26" fill="#B97A12" opacity=".55" />
    </svg>);
}

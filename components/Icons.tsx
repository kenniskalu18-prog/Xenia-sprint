export type IconName = "learn" | "compete" | "badges" | "profile" | "fire" | "bolt" | "cards" | "lock" | "check" | "star" | "book" | "admin" | "plus" | "close" | "camera" | "flask" | "heart" | "bulb" | "target" | "flag" | "trophy" | "gear" | "back" | "speaker" | "atlas" | "library" | "planner";
const P: Record<IconName, React.ReactNode> = {
  learn: <path d="M12 2.8 2.6 10.6a1 1 0 0 0-.35.76V20a1.4 1.4 0 0 0 1.4 1.4H9v-6.2h6v6.2h5.35a1.4 1.4 0 0 0 1.4-1.4v-8.64a1 1 0 0 0-.35-.76z" />,
  compete: <><path d="M6.5 3h11v6.2a5.5 5.5 0 0 1-11 0z" /><path d="M6.5 5H3.6v1.7A3.3 3.3 0 0 0 6.9 10M17.5 5h2.9v1.7A3.3 3.3 0 0 1 17.1 10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><path d="M10.8 14.6h2.4v3.6h-2.4zM8 18.4h8v2.6H8z" /></>,
  badges: <path d="m12 2.4 2.95 6.05 6.65.95-4.8 4.7 1.12 6.6L12 17.55 6.08 20.7l1.12-6.6L2.4 9.4l6.65-.95z" />,
  profile: <><circle cx="12" cy="7.8" r="4.3" /><path d="M3.6 21.2a8.4 8.4 0 0 1 16.8 0z" /></>,
  fire: <path d="M12.6 2.2c.5 3-1.2 4.6-2.7 6.3C8.5 10.1 7 11.8 7 14.4A5.2 5.2 0 0 0 12.2 20a5.4 5.4 0 0 0 5.4-5.5c0-2.2-1-3.7-2-4.9.1 1.4-.4 2.4-1.2 2.9.3-3.3-.3-7.4-1.8-10.3z" />,
  cards: <><rect x="6.5" y="3.2" width="14" height="10.4" rx="2.4" opacity=".5" /><rect x="3.5" y="8" width="14.6" height="12.6" rx="2.6" /></>,
  bolt: <path d="M13.4 2 4.6 13.4h6.1L9.6 22l9.8-12.2h-6.3z" />,
  lock: <><rect x="4.6" y="10.4" width="14.8" height="10.6" rx="2.6" /><path d="M8 10.4V8a4 4 0 0 1 8 0v2.4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></>,
  check: <path d="m5 12.8 4.6 4.6L19.2 7.6" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />,
  star: <path d="m12 2.4 2.95 6.05 6.65.95-4.8 4.7 1.12 6.6L12 17.55 6.08 20.7l1.12-6.6L2.4 9.4l6.65-.95z" />,
  book: <path d="M4 4.6A1.6 1.6 0 0 1 5.6 3H20v15.4H6.2a1.8 1.8 0 0 0 0 3.6H20v-1.6H6.2" />,
  admin: <path d="M12 2.5 4 5.6v6.1c0 4.7 3.3 8.4 8 9.8 4.7-1.4 8-5.1 8-9.8V5.6z" />,
  plus: <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />,
  close: <path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />,
  flask: <path d="M9 2.5h6v2h-1v5.2l5.2 9a2 2 0 0 1-1.7 2.8h-11a2 2 0 0 1-1.7-2.8L10 9.7V4.5H9z" />,
  library: <><rect x="3.2" y="4" width="5.2" height="16" rx="1.6" /><rect x="9.8" y="4" width="5.2" height="16" rx="1.6" /><rect x="16.4" y="5" width="4.6" height="15" rx="1.6" transform="rotate(-12 18.7 12.5)" /><path d="M3.2 16.2h5.2M9.8 16.2H15" stroke="#fff" strokeOpacity=".55" strokeWidth="1.6" /></>,
  planner: <><rect x="3.4" y="5" width="17.2" height="15.6" rx="3" /><path d="M8 2.8v4M16 2.8v4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /><path d="M3.4 10.2h17.2" stroke="#fff" strokeOpacity=".7" strokeWidth="1.8" /><path d="m8.6 15.2 2.2 2.2 4.6-4.6" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></>,
  atlas: <path d="M12 2.5 3.5 7.2v9.6l8.5 4.7 8.5-4.7V7.2L12 2.5zm0 2.3 5.9 3.3L12 11.4 6.1 8.1 12 4.8zM5.5 9.8l5.5 3v6.1l-5.5-3.1V9.8zm13 0v6l-5.5 3.1v-6.1l5.5-3z" />,
  heart: <path d="M12 21s-8.5-5.2-8.5-11A4.7 4.7 0 0 1 12 7.4 4.7 4.7 0 0 1 20.5 10c0 5.8-8.5 11-8.5 11z" />,
  bulb: <path d="M12 2.5a6.5 6.5 0 0 0-3.8 11.8c.6.5.8 1 .8 1.7v.5h6V16c0-.7.2-1.2.8-1.7A6.5 6.5 0 0 0 12 2.5zM9.5 18.5h5v1.3a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2z" />,
  target: <><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="3" /><circle cx="12" cy="12" r="3.6" /></>,
  gear: <><path d="M10.02 4.04 L10.55 1.80 L13.45 1.80 L13.98 4.04 L16.23 4.97 L18.18 3.76 L20.24 5.82 L19.03 7.77 L19.96 10.02 L22.20 10.55 L22.20 13.45 L19.96 13.98 L19.03 16.23 L20.24 18.18 L18.18 20.24 L16.23 19.03 L13.98 19.96 L13.45 22.20 L10.55 22.20 L10.02 19.96 L7.77 19.03 L5.82 20.24 L3.76 18.18 L4.97 16.23 L4.04 13.98 L1.80 13.45 L1.80 10.55 L4.04 10.02 L4.97 7.77 L3.76 5.82 L5.82 3.76 L7.77 4.97Z" fillRule="evenodd" /><circle cx="12" cy="12" r="3.4" fill="#fff" /></>,
  back: <path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />,
  speaker: <><path d="M3 9.500h4l5-4.300v13.600l-5-4.300H3z" /><path d="M15.500 8.500a5 5 0 0 1 0 7M18.300 5.700a9 9 0 0 1 0 12.600" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" /></>,
  flag: <path d="M5 2.5h2.2v19H5zM8.4 4h11l-3 4.6 3 4.6h-11z" />,
  trophy: <><path d="M6.5 3h11v6.2a5.5 5.5 0 0 1-11 0z" /><path d="M6.5 5H3.6v1.7A3.3 3.3 0 0 0 6.9 10M17.5 5h2.9v1.7A3.3 3.3 0 0 1 17.1 10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><path d="M10.8 14.6h2.4v3.6h-2.4zM8 18.4h8v2.6H8z" /></>,
  camera: <><path d="M4 8.2A2.2 2.2 0 0 1 6.2 6h1.5l1.2-1.8h6.2L16.3 6h1.5A2.2 2.2 0 0 1 20 8.2v8.6a2.2 2.2 0 0 1-2.2 2.2H6.2A2.2 2.2 0 0 1 4 16.8z" /><circle cx="12" cy="12.6" r="3.3" fill="#fff" /></>,
};
export function Icon({ name, size = 24, className }: { name: IconName; size?: number; className?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>{P[name]}</svg>;
}

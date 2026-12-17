// Try a real landscape lock (works on Android and most installed apps). Returns true when it took effect.
export async function lockLandscape(): Promise<boolean> {
  try {
    const so = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
    if (!so?.lock) return false;
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen().catch(() => {});
    await so.lock("landscape");
    return true;
  } catch { return false; }
}
export function unlockOrientation() {
  try { (screen.orientation as ScreenOrientation & { unlock?: () => void })?.unlock?.(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch {}
}

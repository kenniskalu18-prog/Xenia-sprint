"use client";
export function RetryButton() {
  return <button className="btn btn-gold w-full max-w-xs" onClick={() => location.reload()}>Try again</button>;
}

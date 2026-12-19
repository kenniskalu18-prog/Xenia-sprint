export const hrs = (m: number) => m < 60 ? `${m}m` : `${(m / 60).toFixed(1)}h`;

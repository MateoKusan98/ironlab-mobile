/** 'wednesday' → 'Wednesday'. The server sends schedule days as lowercase English names. */
export const dayLabel = (day: string) => day.charAt(0).toUpperCase() + day.slice(1);

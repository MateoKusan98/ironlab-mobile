/**
 * A calendar date (YYYY-MM-DD) as the athlete's own clock reads it.
 *
 * 2026-12-22: about twenty screens wrote "today" as the UTC date (`toISOString()` cut at
 * the T). Between midnight and 01:00 in Sarajevo (02:00 in summer) that is still
 * YESTERDAY: a workout started at 00:30 on a Monday was dated Sunday and the v2 block counted
 * it in the previous week; a midnight snack landed on the day before; Home's "today" showed
 * yesterday's food. A date picked in a calendar is local too, so it goes through here as well.
 */
export function localDateStr(d: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

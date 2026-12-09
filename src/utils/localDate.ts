/**
 * The device's LOCAL calendar date as YYYY-MM-DD.
 *
 * `new Date().toISOString().split('T')[0]` is the UTC date: between local
 * midnight and 01:00 (02:00 in summer) in Sarajevo it is still yesterday, so a
 * late meal was filed on the previous day and "today" on the dashboard showed
 * yesterday's log.
 */
export function localDateStr(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Was this server timestamp (a UTC ISO string) taken on the device's local today?
 *
 * The old check was `generatedAt.startsWith(utcToday)`, which compares UTC days.
 * At 00:30 in Sarajevo a plan generated at 20:00 the evening before still reads
 * as "today's", so the athlete was re-served yesterday's session; and a plan
 * generated at 00:30 read as stale all day and was regenerated a second time.
 */
export function isLocalToday(iso: string | null | undefined, now: Date = new Date()): boolean {
  if (!iso) return false;
  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return false;
  return localDateStr(at) === localDateStr(now);
}

/** YYYY-MM of a local date, the key the nutrition calendar is fetched by. */
export function localMonthStr(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

/**
 * A stored 'YYYY-MM-DD' as LOCAL midnight of that day.
 *
 * `new Date('2027-03-01')` is UTC midnight, which west of Greenwich is still
 * 28 February — the round trip back through localDateStr would move the date.
 */
export function parseLocalDate(ymd: string): Date {
  const [y, m, d] = ymd.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
}

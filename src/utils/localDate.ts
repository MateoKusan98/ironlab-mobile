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

/** YYYY-MM of a local date, the key the nutrition calendar is fetched by. */
export function localMonthStr(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

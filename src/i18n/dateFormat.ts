import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { safeLocaleDateString } from './index';
import { useDateLocale } from './useDateLocale';

/**
 * Every date and time the app shows, in the athlete's language.
 *
 * Until 2026-12-09 each screen carried its own `fmtDate` / `formatTime` /
 * `formatRelativeTime`: three relative-time copies that disagreed with each other
 * (one stopped at "23d", one switched to a date after a week, one said "now" in
 * English in every language), and absolute dates hard-coded to 'en-US'.
 */

/** The shapes dates are shown in. Name the shape, not the options object, at the call site. */
export const DATE_FORMATS = {
  /** "9 Dec 2026" */
  dayMonthYear: { day: 'numeric', month: 'short', year: 'numeric' },
  /** "9 Dec" */
  dayMonth: { day: 'numeric', month: 'short' },
  /** "Dec 2026" */
  monthYear: { month: 'short', year: 'numeric' },
} as const satisfies Record<string, Intl.DateTimeFormatOptions>;

export type DateFormat = keyof typeof DATE_FORMATS;

const TIME_OPTIONS: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };

export function formatDate(value: string | Date, locale: string, format: DateFormat): string {
  return safeLocaleDateString(new Date(value), locale, DATE_FORMATS[format]);
}

/** "14:05" (or "2:05 PM", as the locale writes it). */
export function formatClockTime(value: string | Date, locale: string): string {
  return new Date(value).toLocaleTimeString(locale, TIME_OPTIONS);
}

/** "9 Dec, 14:05" — for logs, where the minute matters. */
export function formatDateTime(value: string | Date, locale: string): string {
  return new Date(value).toLocaleString(locale, { ...DATE_FORMATS.dayMonth, ...TIME_OPTIONS });
}

// ─── Relative time ("5m", "3h", "2d") ─────────────────────────────────────────

export type RelativeTime =
  | { unit: 'justNow' }
  | { unit: 'minutes' | 'hours' | 'days'; count: number }
  | { unit: 'date' };

const MS_PER_MINUTE = 60_000;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;

/** Past a week, "23d" makes the reader do arithmetic; the date itself is clearer. */
const RELATIVE_DAYS_LIMIT = 7;

/** How long ago `iso` was, bucketed for a feed timestamp. Pure, so it is testable. */
export function relativeTime(iso: string, now: Date = new Date()): RelativeTime {
  const minutes = Math.floor((now.getTime() - new Date(iso).getTime()) / MS_PER_MINUTE);
  if (minutes < 1) return { unit: 'justNow' };
  if (minutes < MINUTES_PER_HOUR) return { unit: 'minutes', count: minutes };
  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  if (hours < HOURS_PER_DAY) return { unit: 'hours', count: hours };
  const days = Math.floor(hours / HOURS_PER_DAY);
  if (days < RELATIVE_DAYS_LIMIT) return { unit: 'days', count: days };
  return { unit: 'date' };
}

/** `(iso) => "5m"`, translated, falling back to a short date past a week. Empty for no timestamp. */
export function useRelativeTime(): (iso: string | null | undefined) => string {
  const { t } = useTranslation();
  const locale = useDateLocale();
  return useCallback((iso) => {
    if (!iso) return '';
    const ago = relativeTime(iso);
    if (ago.unit === 'date') return formatDate(iso, locale, 'dayMonth');
    if (ago.unit === 'justNow') return t('common.relativeTime.justNow');
    return t(`common.relativeTime.${ago.unit}`, { count: ago.count });
  }, [t, locale]);
}

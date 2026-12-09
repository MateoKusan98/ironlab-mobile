import { localDateStr, parseLocalDate } from '../../../../utils/localDate';
import { isQuickPickMatch, isSameMonth, upcomingMonths, weeksFromNow, weeksUntil } from '../competitionDate';

const now = new Date(2026, 11, 9, 0, 30); // 00:30 local — still the 8th in UTC

describe('competition date picking', () => {
  it('offers next month first and saves it as the 1st, not the last day of the month before', () => {
    const [first] = upcomingMonths(now);
    expect(localDateStr(first)).toBe('2027-01-01');
  });

  it('offers 14 months ahead', () => {
    const months = upcomingMonths(now);
    expect(months).toHaveLength(14);
    expect(localDateStr(months[13])).toBe('2028-02-01');
  });

  it('round-trips a stored date without moving it a day', () => {
    expect(localDateStr(parseLocalDate('2027-03-01'))).toBe('2027-03-01');
  });

  it('still highlights an 8-week quick pick reopened two days later', () => {
    const picked = weeksFromNow(8, now);
    const twoDaysLater = new Date(now.getTime() + 2 * 86_400_000);
    expect(isQuickPickMatch(picked, 8, twoDaysLater)).toBe(true);
    expect(isQuickPickMatch(picked, 12, twoDaysLater)).toBe(false);
  });

  it('highlights the month a stored date falls in', () => {
    expect(isSameMonth(parseLocalDate('2027-03-20'), new Date(2027, 2, 1))).toBe(true);
    expect(isSameMonth(null, new Date(2027, 2, 1))).toBe(false);
  });

  it('counts a meet 8 days out as 2 weeks away', () => {
    expect(weeksUntil(new Date(now.getTime() + 8 * 86_400_000), now)).toBe(2);
  });
});

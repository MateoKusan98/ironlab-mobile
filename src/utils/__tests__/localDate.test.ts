import { isLocalToday, localDateStr, localMonthStr } from '../localDate';

describe('localDateStr', () => {
  it('files a meal logged at 00:30 local time on the local day, not on yesterday (UTC)', () => {
    // Local midnight-thirty: in Sarajevo this instant is still the previous day in UTC.
    const justAfterMidnight = new Date(2026, 11, 7, 0, 30);
    expect(localDateStr(justAfterMidnight)).toBe('2026-12-07');
  });

  it('zero-pads month and day', () => {
    expect(localDateStr(new Date(2026, 0, 5, 12))).toBe('2026-01-05');
  });

  it('saves a competition picked as "March" as 1 March, not 28 February', () => {
    // The month picker builds local midnight on the 1st; toISOString() turned that
    // into the last day of the previous month and shifted the whole taper by a day.
    expect(localDateStr(new Date(2027, 2, 1))).toBe('2027-03-01');
  });
});

describe('isLocalToday', () => {
  const at0030 = new Date(2026, 11, 9, 0, 30);

  it('reads a plan generated at 20:00 last night as stale at 00:30, not as today\'s', () => {
    const lastNight = new Date(2026, 11, 8, 20, 0).toISOString();
    expect(isLocalToday(lastNight, at0030)).toBe(false);
  });

  it('reads a plan generated at 00:10 as today\'s for the rest of the local day', () => {
    const justAfterMidnight = new Date(2026, 11, 9, 0, 10).toISOString();
    expect(isLocalToday(justAfterMidnight, new Date(2026, 11, 9, 18, 0))).toBe(true);
  });

  it('says no rather than guessing when there is no timestamp or it does not parse', () => {
    expect(isLocalToday(null, at0030)).toBe(false);
    expect(isLocalToday('not a date', at0030)).toBe(false);
  });
});

describe('localMonthStr', () => {
  it('turns a 0-based JS month into the YYYY-MM the calendar endpoint expects', () => {
    expect(localMonthStr(2026, 0)).toBe('2026-01');
    expect(localMonthStr(2026, 11)).toBe('2026-12');
  });
});

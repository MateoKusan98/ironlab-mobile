import { localDateStr } from '../localDate';

describe('localDateStr (2026-12-22: "today" was the UTC date)', () => {
  it('dates a workout started at 00:30 local on the local day, not the UTC one', () => {
    // Built from local fields, so this is 00:30 on the device's own calendar whatever its zone.
    const justAfterMidnight = new Date(2026, 11, 21, 0, 30);
    expect(localDateStr(justAfterMidnight)).toBe('2026-12-21');
  });

  it('dates a late-evening set on its own day', () => {
    expect(localDateStr(new Date(2026, 11, 21, 23, 59))).toBe('2026-12-21');
  });

  it('zero-pads month and day', () => {
    expect(localDateStr(new Date(2027, 0, 4, 12))).toBe('2027-01-04');
  });
});

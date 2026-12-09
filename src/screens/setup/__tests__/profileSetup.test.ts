import { dobAge, dobToIsoDate, genderToSave, range } from '../profile/profileSetup';

describe('dobToIsoDate', () => {
  it('zero-pads month and day so the backend date validator accepts it', () => {
    expect(dobToIsoDate({ month: 'Sep', day: 8, year: 2001 })).toBe('2001-09-08');
  });

  it('maps December to 12, not 11', () => {
    expect(dobToIsoDate({ month: 'Dec', day: 31, year: 1990 })).toBe('1990-12-31');
  });
});

describe('dobAge', () => {
  it('reads the month name the wheel shows, not a 0-based index', () => {
    expect(dobAge({ month: 'Sep', day: 8, year: 2001 }, new Date(2026, 8, 7))).toBe(24);
    expect(dobAge({ month: 'Sep', day: 8, year: 2001 }, new Date(2026, 8, 8))).toBe(25);
  });
});

describe('genderToSave', () => {
  it('saves what the athlete typed under Other', () => {
    expect(genderToSave('Other', 'Non-binary')).toBe('Non-binary');
  });

  it('falls back to Other when nothing was typed', () => {
    expect(genderToSave('Other', '')).toBe('Other');
  });

  it('ignores leftover text once a listed gender is picked', () => {
    expect(genderToSave('Female', 'typed then changed mind')).toBe('Female');
  });
});

describe('range', () => {
  it('is inclusive at both ends', () => {
    expect(range(1, 3)).toEqual([1, 2, 3]);
  });
});

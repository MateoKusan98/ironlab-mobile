import { ageOn } from '../age';

describe('ageOn', () => {
  const born = { year: 2001, month: 9, day: 8 };

  it('does not read the year from a constant (the wizard showed 2024 - year on 2026-12-09)', () => {
    expect(ageOn(born, new Date(2026, 11, 9))).toBe(25);
  });

  it('is one year less the day before the birthday', () => {
    expect(ageOn(born, new Date(2026, 8, 7))).toBe(24);
  });

  it('turns over on the birthday itself', () => {
    expect(ageOn(born, new Date(2026, 8, 8))).toBe(25);
  });

  it('counts a birthday later in the same month as still ahead', () => {
    expect(ageOn({ year: 1990, month: 12, day: 31 }, new Date(2026, 11, 9))).toBe(35);
  });
});

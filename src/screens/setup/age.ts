export interface BirthDate {
  year: number;
  /** 1–12. */
  month: number;
  day: number;
}

/**
 * Whole years lived on `today`, counted in the device's local calendar.
 *
 * 2026-12-09: the setup wizard showed `2024 - dob.year`, a year frozen at the
 * time the screen was written, so every athlete read two years younger than
 * they were, and anyone whose birthday was still ahead read one year older on
 * top of that.
 */
export function ageOn(birth: BirthDate, today: Date = new Date()): number {
  const years = today.getFullYear() - birth.year;
  const month = today.getMonth() + 1;
  const birthdayStillAhead = month < birth.month || (month === birth.month && today.getDate() < birth.day);
  return birthdayStillAhead ? years - 1 : years;
}

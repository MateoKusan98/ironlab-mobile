import { ageOn } from '../age';

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Wheel-picker shape: the month is its short name, as the wheel shows it. */
export interface DobSelection {
  month: string;
  day: number;
  year: number;
}

export type Gender = 'Male' | 'Female' | 'Other';
export const GENDERS: Gender[] = ['Male', 'Female', 'Other'];
export const OTHER_GENDER_MAX_LENGTH = 30;

export const BIRTH_YEAR_RANGE = { min: 1950, max: 2010 };
// Ruler bounds in whichever unit is selected — wide enough for lbs, so kg users scroll.
export const BODY_WEIGHT_RANGE = { min: 60, max: 350 };
export const HEIGHT_RANGE = { min: 100, max: 250 };

/** Inclusive integer range, for picker data. */
export function range(start: number, end: number): number[] {
  const result: number[] = [];
  for (let i = start; i <= end; i++) result.push(i);
  return result;
}

export function monthNumber(dob: DobSelection): number {
  return MONTHS.indexOf(dob.month) + 1;
}

export function dobAge(dob: DobSelection, today?: Date): number {
  return ageOn({ year: dob.year, month: monthNumber(dob), day: dob.day }, today);
}

/** YYYY-MM-DD, the shape the backend's IsValidDateString accepts. */
export function dobToIsoDate(dob: DobSelection): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${dob.year}-${pad(monthNumber(dob))}-${pad(dob.day)}`;
}

/** "Other" carries the athlete's own words when they typed any. */
export function genderToSave(gender: string, otherGenderText: string): string {
  return gender === 'Other' ? (otherGenderText || 'Other') : gender;
}

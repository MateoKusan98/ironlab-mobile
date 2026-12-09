import { palette } from '../../../theme';

export type LimbLength = 'long' | 'average' | 'short';
export type RetentionLevel = 'low' | 'normal' | 'elevated' | 'high';

export interface Leverages {
  armLength: LimbLength;
  torsoLength: LimbLength;
  femurLength: LimbLength;
  build: string;
  implications: string[];
}

export interface WaterRetention {
  level: RetentionLevel;
  score: number; // 1-5
  note: string;
}

/**
 * The shape this screen renders. `@shared`'s BodyScanAnalysis (the route param) is
 * all-optional and types leverages / water retention as strings, so the screen narrows
 * it to this.
 */
export interface BodyScanReport {
  bodyFatPercentage: number;
  bodyWaterPercentage: number;
  leanMassKg: number;
  fatMassKg: number;
  muscleMassKg: number;
  boneMassKg: number;
  visceralFatLevel: number;
  bmr: number;
  metabolicAge: number | null;
  goal: string;
  explanation: string;
  calories: number;
  macros: { protein: number; fat: number; carbs: number };
  leverages?: Leverages;
  waterRetention?: WaterRetention;
}

export const VISCERAL_FAT_SCALE_MAX = 12;
export const RETENTION_SCALE_MAX = 5;
// Above this the metabolic-age figure is shown as a warning rather than a win.
export const METABOLIC_AGE_GOOD_MAX = 30;

export function retentionColor(level: RetentionLevel): string {
  switch (level) {
    case 'low': return palette.info[400];
    case 'normal': return palette.success[400];
    case 'elevated': return palette.warning[400];
    case 'high': return palette.error[400];
  }
}

export function visceralFatColor(level: number): string {
  if (level <= 4) return palette.success[400];
  if (level <= 8) return palette.warning[400];
  return palette.error[400];
}

type FatBand = { below: number; label: string; color: string };

// Exclusive upper bounds of the ACE body-fat categories; women carry ~8 points more essential fat.
const FEMALE_BANDS: FatBand[] = [
  { below: 14, label: 'Essential', color: palette.info[400] },
  { below: 21, label: 'Athletic', color: palette.success[400] },
  { below: 25, label: 'Fitness', color: palette.success[500] },
  { below: 32, label: 'Average', color: palette.warning[400] },
];
const MALE_BANDS: FatBand[] = [
  { below: 6, label: 'Essential', color: palette.info[400] },
  { below: 14, label: 'Athletic', color: palette.success[400] },
  { below: 18, label: 'Fitness', color: palette.success[500] },
  { below: 25, label: 'Average', color: palette.warning[400] },
];
const OBESE = { label: 'Obese', color: palette.error[400] };

export function bodyFatRating(pct: number, isFemale: boolean): { label: string; color: string } {
  const band = (isFemale ? FEMALE_BANDS : MALE_BANDS).find((b) => pct < b.below);
  return band ? { label: band.label, color: band.color } : OBESE;
}

/** Water / fat / everything else, as percentages for the composition bar. */
export function compositionSegments(report: BodyScanReport) {
  const water = report.bodyWaterPercentage;
  const fat = report.bodyFatPercentage;
  return { water, fat, leanOther: Math.max(0, 100 - water - fat) };
}

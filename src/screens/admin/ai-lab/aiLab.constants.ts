import { palette } from '../../../theme';

export const PHASES = ['accumulation', 'intensification', 'peaking', 'deload'] as const;
export const FATIGUE_LEVELS = ['none', 'mild', 'elevated', 'high'] as const;
export type FatigueLevel = typeof FATIGUE_LEVELS[number];

export const PHASE_COLORS: Record<string, string> = {
  accumulation:   palette.brand[400],
  intensification: palette.warning[400],
  peaking:        palette.error[400],
  deload:         palette.success[400],
};
export const FATIGUE_COLORS: Record<string, string> = {
  none:     palette.success[400],
  mild:     palette.brand[400],
  elevated: palette.warning[400],
  high:     palette.error[400],
};

export const WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

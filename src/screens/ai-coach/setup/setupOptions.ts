import { Plant, Trophy } from 'phosphor-react-native';
import type { Icon } from 'phosphor-react-native';

export type SetupMode = 'easy' | 'advanced';

// The first question forks onboarding by mode. Easy Mode is the short "express"
// path (a general get-in-shape program, no hypertrophy-vs-strength choice, no
// 1RMs); Advanced Mode is the full questionnaire. Easy is recommended for
// beginners and is the default.
export const MODE_OPTIONS: { value: SetupMode; titleKey: string; subKey: string; badgeKey?: string; icon: Icon }[] = [
  { value: 'easy', titleKey: 'aiCoachSetup.easyModeTitle', subKey: 'aiCoachSetup.easyModeSub', badgeKey: 'aiCoachSetup.easyModeBadge', icon: Plant },
  { value: 'advanced', titleKey: 'aiCoachSetup.advancedModeTitle', subKey: 'aiCoachSetup.advancedModeSub', icon: Trophy },
];

export const TIME_OPTIONS = [
  { value: 'morning', labelKey: 'aiCoachSetup.morning', subKey: 'aiCoachSetup.morningSub' },
  { value: 'afternoon', labelKey: 'aiCoachSetup.afternoon', subKey: 'aiCoachSetup.afternoonSub' },
  { value: 'evening', labelKey: 'aiCoachSetup.evening', subKey: 'aiCoachSetup.eveningSub' },
] as const;

const DURATION_STEP_MIN = 5;
const MAX_DURATION_MIN = 115;
/** 5, 10 … 115 minutes. */
export const DURATIONS = Array.from({ length: MAX_DURATION_MIN / DURATION_STEP_MIN }, (_, i) => (i + 1) * DURATION_STEP_MIN);

/** Index = intensity − 1. */
export const INTENSITY_LABELS = ['Easy', 'Light', 'Moderate', 'Hard', 'Max'];

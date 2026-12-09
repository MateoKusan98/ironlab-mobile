import React from 'react';
import type { MuscleLandmark } from '../../../services/session.service';
import { Moon, Minus, ThumbsUp, Fire, Lightning, Barbell } from 'phosphor-react-native';
import { theme, palette } from '../../../theme';

export const fmtNum = (n: number): string => n.toLocaleString();

export const MOOD_ICON: Record<string, React.ReactElement> = {
  tired:   <Moon size={18} weight="fill" color={theme.mood.tired} />,
  neutral: <Minus size={18} weight="bold" color={theme.mood.neutral} />,
  good:    <ThumbsUp size={18} weight="fill" color={theme.mood.good} />,
  great:   <Fire size={18} weight="fill" color={theme.mood.great} />,
  elite:   <Lightning size={18} weight="fill" color={theme.mood.elite} />,
};

// Muscle-group and tier colours are shared design data — a second stats view
// must not invent its own scale. See theme.chart / theme.rank.
export const MUSCLE_COLORS = theme.chart.muscleGroup;

export const LIFT_ICON: Record<string, React.ReactElement> = {
  squat:      <Barbell size={18} weight="bold" color={palette.brand[400]} />,
  benchPress: <Barbell size={18} weight="fill" color={palette.info[300]} />,
  deadlift:   <Lightning size={18} weight="fill" color={palette.yellow[500]} />,
};

export const LIFT_META: Record<string, { label: string }> = {
  squat: { label: 'Squat' },
  benchPress: { label: 'Bench Press' },
  deadlift: { label: 'Deadlift' },
};

export const LANDMARK_STATUS: Record<MuscleLandmark['status'], { color: string; label: string }> = {
  under:        { color: theme.volumeStatus.under, label: 'Below MEV' },
  optimal:      { color: theme.volumeStatus.optimal, label: 'Optimal' },
  high:         { color: theme.volumeStatus.high, label: 'High' },
  overreaching: { color: theme.volumeStatus.overreaching, label: 'Overreaching' },
};

export const LEVEL_COLOR = theme.rank;

export const DOW_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

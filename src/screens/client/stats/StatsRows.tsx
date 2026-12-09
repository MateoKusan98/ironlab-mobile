import React from 'react';
import { View, Text, TouchableOpacity, DimensionValue } from 'react-native';
import type { TopExercise, ExerciseProgression, MainLiftData, MuscleLandmark, PRTimelineEntry, RepMaxRecord, StrengthLift } from '../../../services/session.service';
import { Trophy, Medal } from 'phosphor-react-native';
import { palette, alpha } from '../../../theme';
import { formatNumber, formatWeight, loggedInUnit, unitLabel } from '../../../units/weight';
import { useTranslation } from 'react-i18next';
import { useExerciseName } from '../../../hooks/useExerciseName';
import { useLiftingUnit } from '../../../units/useLiftingUnit';
import { useOpenExerciseHistory } from '../exercise-history/useOpenExerciseHistory';
import { formatDate } from '../../../i18n/dateFormat';
import { useDateLocale } from '../../../i18n/useDateLocale';
import { MUSCLE_COLORS, LIFT_ICON, LIFT_META, LANDMARK_STATUS, LEVEL_COLOR } from './statsMeta';
import { styles } from './stats.styles';

/** One-record rows: a lift, an exercise, a PR, a muscle landmark. */
export const MainLiftCard: React.FC<{ liftKey: string; data: MainLiftData | null }> = ({ liftKey, data }) => {
  const unit = useLiftingUnit();
  const { t } = useTranslation();
  const { exName } = useExerciseName();
  const meta = LIFT_META[liftKey];
  if (!meta) return null;
  return (
    <View style={styles.liftCard}>
      <View style={styles.liftIcon}>{LIFT_ICON[liftKey]}</View>
      <Text style={styles.liftName}>{exName(meta.label)}</Text>
      {data ? (
        <>
          <Text style={styles.liftEst1RM}>{formatNumber(loggedInUnit(data.coach1RM ?? data.est1RM, unit))}<Text style={styles.liftUnit}>{unitLabel(unit)}</Text></Text>
          <Text style={styles.liftSub}>{data.coach1RM != null ? t('stats.coachEst') : t('stats.epleyEst')}</Text>
          {data.coach1RM != null && (
            <Text style={styles.liftAltEst}>{t('stats.epleyEst')} · {formatWeight(data.est1RM, unit)}</Text>
          )}
          {data.weight != null && data.reps != null && (
            <Text style={styles.liftDetail}>{formatWeight(data.weight, unit)} × {data.reps}</Text>
          )}
        </>
      ) : (
        <Text style={styles.liftNoData}>—</Text>
      )}
    </View>
  );
};

export const ExerciseRow: React.FC<{ exercise: TopExercise; rank: number }> = ({ exercise, rank }) => {
  const openHistory = useOpenExerciseHistory();
  const unit = useLiftingUnit();
  const { t } = useTranslation();
  const { exName } = useExerciseName();
  return (
    <TouchableOpacity style={styles.exRow} onPress={() => openHistory(exercise.name)} accessibilityRole="button">
      <Text style={styles.exRank}>#{rank}</Text>
      <View style={styles.exInfo}>
        <Text style={styles.exName}>{exName(exercise.name)}</Text>
        <Text style={styles.exMeta}>{exercise.muscleGroup} · {exercise.totalSets} {t('stats.sets')} · {t('stats.best')} {formatWeight(exercise.bestWeight, unit)}</Text>
      </View>
      <View style={styles.exRight}>
        <Text style={styles.ex1RM}>{formatWeight(exercise.best1RM, unit)}</Text>
        <Text style={styles.ex1RMLabel}>{t('stats.est1RM')}</Text>
      </View>
    </TouchableOpacity>
  );
};

export const ProgressionRow: React.FC<{ progression: ExerciseProgression }> = ({ progression }) => {
  const openHistory = useOpenExerciseHistory();
  const unit = useLiftingUnit();
  const { t } = useTranslation();
  const { exName } = useExerciseName();
  const first = progression.points[0].estimated1RM;
  const last = progression.points[progression.points.length - 1].estimated1RM;
  const pct = first > 0 ? ((last - first) / first * 100) : 0;
  const isUp = pct >= 0;
  const maxVal = Math.max(...progression.points.map(p => p.estimated1RM));
  const minVal = Math.min(...progression.points.map(p => p.estimated1RM));
  const range = maxVal - minVal || 1;
  return (
    <TouchableOpacity style={styles.progRow} onPress={() => openHistory(progression.name)} accessibilityRole="button">
      <View style={{ flex: 1 }}>
        <Text style={styles.progName}>{exName(progression.name)}</Text>
        <Text style={styles.progSub}>
          {formatWeight(first, unit)} → {formatWeight(last, unit)} {t('stats.est1RM')} · {t('stats.sessionCount', { count: progression.points.length })}
        </Text>
        <View style={styles.sparkline}>
          {progression.points.slice(-12).map((p, i) => {
            const h = Math.max(((p.estimated1RM - minVal) / range) * 22, 2);
            return (
              <View key={i} style={[styles.sparkBar, {
                height: h,
                backgroundColor: isUp ? palette.success[500] : palette.error[500],
                opacity: 0.5 + (i / progression.points.length) * 0.5,
              }]} />
            );
          })}
        </View>
      </View>
      <Text style={[styles.progChange, { color: isUp ? palette.success[500] : palette.error[500] }]}>
        {isUp ? '+' : ''}{pct.toFixed(1)}%
      </Text>
    </TouchableOpacity>
  );
};

export const StrengthLiftRow: React.FC<{ liftKey: string; lift: StrengthLift }> = ({ liftKey, lift }) => {
  const unit = useLiftingUnit();
  const { exName } = useExerciseName();
  const meta = LIFT_META[liftKey];
  const color = LEVEL_COLOR[lift.level] ?? palette.brand[500];
  return (
    <View style={styles.ssRow}>
      <View style={styles.ssHeader}>
        <Text style={styles.ssLiftName}>{exName(meta?.label ?? liftKey)}</Text>
        <View style={[styles.ssBadge, { backgroundColor: color + '22', borderColor: color }]}>
          <Text style={[styles.ssBadgeText, { color }]}>{lift.level}</Text>
        </View>
      </View>
      <View style={styles.ssMetaRow}>
        <Text style={styles.ssMeta}>{formatWeight(lift.e1RM, unit)} · {lift.ratio}× BW</Text>
        {lift.nextLevel && <Text style={styles.ssMetaDim}>→ {lift.nextLevel}</Text>}
      </View>
      <View style={styles.ssBarBg}>
        <View style={[styles.ssBarFill, { width: `${Math.round(lift.progressToNext * 100)}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
};

export const PRRow: React.FC<{ pr: PRTimelineEntry }> = ({ pr }) => {
  const unit = useLiftingUnit();
  const locale = useDateLocale();
  const { exName } = useExerciseName();
  const isTrue = pr.tier === 'pr';
  return (
    <View style={styles.prRow}>
      <View style={[styles.prIcon, { backgroundColor: isTrue ? alpha(palette.yellow[500], 0.133) : palette.gray[700] }]}>
        {isTrue
          ? <Trophy size={16} weight="fill" color={palette.yellow[500]} />
          : <Medal size={16} weight="regular" color={palette.gray[300]} />}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.prName}>{exName(pr.exerciseName)}</Text>
        <Text style={styles.prMeta}>{formatWeight(pr.weight, unit)} × {pr.reps} · {formatDate(pr.date, locale, 'dayMonth')}</Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={[styles.prValue, { color: isTrue ? palette.yellow[500] : palette.gray[200] }]}>{formatWeight(pr.weight, unit)}</Text>
        <Text style={styles.prTier}>{isTrue ? 'PR' : 'Mini PR'}</Text>
      </View>
    </View>
  );
};

export const RepMaxTable: React.FC<{ record: RepMaxRecord }> = ({ record }) => {
  const unit = useLiftingUnit();
  const { exName } = useExerciseName();
  return (
    <View style={styles.rmCard}>
      <Text style={styles.rmTitle}>{exName(record.exerciseName)}</Text>
      <View style={styles.rmGrid}>
        {record.maxes.map(m => (
          <View key={m.reps} style={styles.rmCell}>
            <Text style={styles.rmReps}>{m.reps}RM</Text>
            <Text style={styles.rmWeight}>{formatWeight(m.weight, unit)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export const LandmarkRow: React.FC<{ lm: MuscleLandmark }> = ({ lm }) => {
  const status = LANDMARK_STATUS[lm.status];
  const scaleMax = lm.mrv * 1.15;
  const pos = (v: number): DimensionValue => `${Math.min((v / scaleMax) * 100, 100)}%`;
  const zoneWidth = `${Math.min(((lm.mav - lm.mev) / scaleMax) * 100, 100)}%` as DimensionValue;
  return (
    <View style={styles.lmRow}>
      <View style={styles.muscleHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={[styles.muscleColorDot, { backgroundColor: MUSCLE_COLORS[lm.name] ?? palette.brand[500] }]} />
          <Text style={styles.muscleName}>{lm.name}</Text>
        </View>
        <Text style={[styles.lmStatus, { color: status.color }]}>{lm.weeklySets}/wk · {status.label}</Text>
      </View>
      <View style={styles.lmTrack}>
        <View style={[styles.lmZone, { left: pos(lm.mev), width: zoneWidth }]} />
        <View style={[styles.lmMarker, { left: pos(lm.weeklySets), backgroundColor: status.color }]} />
      </View>
      <View style={styles.lmScale}>
        <Text style={styles.lmScaleText}>MEV {lm.mev}</Text>
        <Text style={styles.lmScaleText}>MAV {lm.mav}</Text>
        <Text style={styles.lmScaleText}>MRV {lm.mrv}</Text>
      </View>
    </View>
  );
};

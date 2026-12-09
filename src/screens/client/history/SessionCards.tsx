import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Trophy, PersonSimpleRun } from 'phosphor-react-native';
import { palette } from '../../../theme';
import type { WorkoutSession } from '../../../services/session.service';
import { IconText } from '../../../components/ui/InlineIcon';
import { useExerciseName } from '../../../hooks/useExerciseName';
import { formatWeight, loggedInUnit, unitLabel } from '../../../units/weight';
import { useLiftingUnit } from '../../../units/useLiftingUnit';
import { prSetsInOrder, sessionStats } from './historyWeek';
import { styles } from './history.styles';

// Cardio types whose i18n key differs from the stored value
const CARDIO_I18N_KEY: Record<string, string> = { jump_rope: 'jumpRope' };

type CardProps = { session: WorkoutSession; dayLabel: string };

const CardDate: React.FC<CardProps> = ({ session, dayLabel }) => (
  <View style={styles.cardTopLeft}>
    <Text style={styles.cardDay}>{dayLabel}</Text>
    {!!session.durationMinutes && <Text style={styles.cardDuration}>{session.durationMinutes} min</Text>}
  </View>
);

const CardNotes: React.FC<{ notes?: string | null }> = ({ notes }) =>
  notes ? <Text style={styles.cardNotes}>"{notes}"</Text> : null;

/**
 * Cardio sessions have no sets — they get their own card instead of the strength
 * layout (which would show "0 exercises · 0 sets").
 */
export const CardioSessionCard: React.FC<CardProps> = ({ session, dayLabel }) => {
  const { t } = useTranslation();
  const type = session.cardioType;
  const stats = [
    session.cardioDistanceKm ? `${session.cardioDistanceKm} km` : null,
    session.cardioCaloriesBurned ? `${session.cardioCaloriesBurned} kcal` : null,
    session.cardioAvgHeartRate ? `${session.cardioAvgHeartRate} bpm` : null,
  ].filter(Boolean) as string[];
  return (
    <View style={[styles.sessionCard, styles.cardioCard]}>
      <View style={styles.cardTop}>
        <CardDate session={session} dayLabel={dayLabel} />
        <View style={styles.cardioPill}>
          <PersonSimpleRun size={13} weight="bold" color={palette.brand[400]} />
          <Text style={styles.cardioPillText}>{type ? t(`cardio.${CARDIO_I18N_KEY[type] ?? type}`) : t('cardio.title')}</Text>
        </View>
      </View>
      {stats.length > 0 && (
        <View style={styles.cardStats}>
          {stats.map((s, i) => (
            <React.Fragment key={s}>
              {i > 0 && <Text style={styles.cardStatDot}>·</Text>}
              <Text style={styles.cardStat}>{s}</Text>
            </React.Fragment>
          ))}
        </View>
      )}
      <CardNotes notes={session.notes} />
    </View>
  );
};

const PrSetList: React.FC<{ session: WorkoutSession }> = ({ session }) => {
  const { exName } = useExerciseName();
  const unit = useLiftingUnit();
  return (
    <View style={styles.prSetList}>
      {prSetsInOrder(session).map((s) => (
        <Text key={s.id} style={styles.prSetText}>
          {exName(s.exerciseName)}: {s.weightUsed != null ? formatWeight(s.weightUsed, unit) : '—'} × {s.repsCompleted} ({s.repsCompleted}RM) · PR
        </Text>
      ))}
    </View>
  );
};

const EnergyAndMood: React.FC<{ session: WorkoutSession }> = ({ session }) => {
  const { t } = useTranslation();
  if (session.energyLevel == null && !session.mood) return null;
  return (
    <View style={styles.cardMeta}>
      {session.energyLevel != null && <Text style={styles.cardMetaText}>{t('history.energy')} {session.energyLevel}/5</Text>}
      {session.mood && (
        <Text style={styles.cardMetaText}>· {t('history.mood')}: {t(`session.moods.${session.mood}`, { defaultValue: session.mood })}</Text>
      )}
    </View>
  );
};

export const StrengthSessionCard: React.FC<CardProps & { onPress: () => void }> = ({ session, dayLabel, onPress }) => {
  const { t } = useTranslation();
  const { exName } = useExerciseName();
  const unit = useLiftingUnit();
  const stats = sessionStats(session);
  return (
    <TouchableOpacity
      accessibilityRole="button"
      style={[styles.sessionCard, stats.hasPR && styles.sessionCardPR]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={styles.cardTop}>
        <CardDate session={session} dayLabel={dayLabel} />
        {stats.hasPR && (
          <View style={styles.prBadge}>
            <IconText icon={Trophy} style={styles.prBadgeText}>{t('history.prDay')}</IconText>
          </View>
        )}
      </View>

      <View style={styles.cardStats}>
        <Text style={styles.cardStat}>{stats.exercises} {t('history.exercises')}</Text>
        <Text style={styles.cardStatDot}>·</Text>
        <Text style={styles.cardStat}>{stats.sets} sets</Text>
        {stats.volume > 0 && (
          <>
            <Text style={styles.cardStatDot}>·</Text>
            <Text style={styles.cardStat}>{Math.round(loggedInUnit(stats.volume, unit)).toLocaleString()}{unitLabel(unit)} total</Text>
          </>
        )}
      </View>

      <Text style={styles.cardExercises}>
        {stats.topExerciseNames.map((n) => exName(n)).join(', ')}{stats.extraCount > 0 ? ` +${stats.extraCount} more` : ''}
      </Text>

      {stats.hasPR && <PrSetList session={session} />}
      <EnergyAndMood session={session} />
      <CardNotes notes={session.notes} />
    </TouchableOpacity>
  );
};

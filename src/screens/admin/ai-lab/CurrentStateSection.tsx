import React from 'react';
import { Text, View } from 'react-native';
import type { AdminUserState } from '../../../services/ai-coach.service';
import { palette } from '../../../theme';
import { FATIGUE_COLORS, PHASE_COLORS } from './aiLab.constants';
import { PhaseBar, Row, Section } from './LabControls';
import { cycleSlots } from './labSection';
import { styles } from './aiLab.styles';

/** Read-only snapshot: phase, slot, fatigue (real vs. what the athlete sees), memory, PR forecast. */
export function CurrentStateSection({ state }: { state: AdminUserState }) {
  const { cycleN } = cycleSlots(state);
  return (
    <Section title="Current State">
      <View style={styles.statGrid}>
        <View style={styles.statCell}>
          <Text style={[styles.statBig, { color: PHASE_COLORS[state.phase ?? ''] ?? palette.brand[400] }]}>
            {(state.phase ?? 'none').toUpperCase()}
          </Text>
          <Text style={styles.statSub}>Phase</Text>
          <PhaseBar week={state.weekInPhase} total={state.totalWeeks} phase={state.phase ?? 'accumulation'} />
        </View>
        <View style={styles.statCell}>
          <Text style={styles.statBig}>{state.cycleSlot + 1}<Text style={styles.statOf}>/{cycleN}</Text></Text>
          <Text style={styles.statSub}>Cycle Slot</Text>
        </View>
        <View style={styles.statCell}>
          <Text style={[styles.statBig, { color: FATIGUE_COLORS[state.fatigueReal] ?? palette.gray[400] }]}>
            {state.fatigueReal.toUpperCase()}
          </Text>
          <Text style={styles.statSub}>Real Fatigue</Text>
        </View>
        <View style={styles.statCell}>
          <Text style={[styles.statBig, { color: FATIGUE_COLORS[state.fatigueAthlete.level] ?? palette.gray[400] }]}>
            {state.fatigueAthlete.level.toUpperCase()}
          </Text>
          <Text style={styles.statSub}>Athlete Sees</Text>
        </View>
        <View style={styles.statCell}>
          <Text style={styles.statBig}>{state.totalSessions}</Text>
          <Text style={styles.statSub}>Sessions</Text>
        </View>
      </View>
      <Row label="Plan rate limit" value={`${state.planRateLimitCount}/${state.planRateLimitMax} today`}
        accent={state.planRateLimitCount >= state.planRateLimitMax ? palette.error[400] : undefined} />
      <Row label="Plan generated" value={state.planGeneratedAt ? new Date(state.planGeneratedAt).toLocaleTimeString() : '—'} />
      {state.trainingDays && (
        <Row label="Training days" value={state.trainingDays.map((d) => d.slice(0, 3)).join(', ')} />
      )}
      {(state.squatFreq || state.benchFreq || state.deadliftFreq) && (
        <Row
          label="Big 3 freq"
          value={[
            state.squatFreq && `Sq ${state.squatFreq}x`,
            state.benchFreq && `Bn ${state.benchFreq}x`,
            state.deadliftFreq && `Dl ${state.deadliftFreq}x`,
          ].filter(Boolean).join('  ')}
        />
      )}
      <Row label="Memory (hot)" value={`${state.memoryLength} chars`} />
      <Row label="Memory (archive)" value={`${state.memoryArchiveLength} chars`} />
      <Row label="Active notes" value={String(state.activeNotesCount)} />
      <Row label="Exercise intel" value={`${state.exerciseIntelCount} exercises`} />
      {/* "Real" is the override-free computation; "Athlete Sees" is the readiness
          gate's answer. They diverge only for a reason — name it. */}
      {state.fatigueAthlete.level !== state.fatigueReal && (
        <Row
          label="Why they differ"
          value={
            state.fatigueOverride ? `admin override → ${state.fatigueOverride}`
              : state.fatigueAthlete.dismissed ? 'athlete dismissed ("feeling fine")'
              : state.fatigueAthlete.scheduledDeload ? 'scheduled deload week'
              : 'unexplained — investigate'
          }
          accent={palette.warning[400]}
        />
      )}
      <Row label="Readiness gate" value={state.fatigueAthlete.requiresAck ? 'will prompt athlete' : 'silent'} />
      {/* PR forecast — the athlete's own endpoint, not a recomputation, so this
          can never disagree with the card they were shown. The accuracy row is
          the whole point of the calibration log: a forecast nobody scores is a
          horoscope. */}
      <Row
        label="PR forecast"
        value={
          state.prForecast?.suppressed ? 'suppressed (hypertrophy)'
            : state.prForecast?.best
              ? `${state.prForecast.best.label} — ${state.prForecast.best.verdict}` +
                (state.prForecast.best.marginPct != null ? ` (${state.prForecast.best.marginPct > 0 ? '+' : ''}${state.prForecast.best.marginPct}%)` : '')
              : 'no data'
        }
        accent={state.prForecast?.best?.verdict === 'primed' ? palette.success[500] : undefined}
      />
      <Row
        label="Forecast accuracy"
        value={
          state.prForecastAccuracy?.tested
            ? `${state.prForecastAccuracy.accuracyPct}% (${state.prForecastAccuracy.correct}/${state.prForecastAccuracy.tested} tested, ${state.prForecastAccuracy.open} open)`
            : `not yet scored (${state.prForecastAccuracy?.open ?? 0} open)`
        }
      />
      {state.fatigueEvidence.length > 0 && (
        <View style={styles.evidenceBox}>
          {state.fatigueEvidence.map((e, i) => (
            <Text key={i} style={styles.evidenceItem}>• {e}</Text>
          ))}
        </View>
      )}
    </Section>
  );
}

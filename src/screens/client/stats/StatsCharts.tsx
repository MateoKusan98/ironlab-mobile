import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import type { AthleteStats, MuscleGroup, BodyCompositionPoint } from '../../../services/session.service';
import { palette } from '../../../theme';
import { formatVolume } from '../../../units/weight';
import { useLiftingUnit } from '../../../units/useLiftingUnit';
import { localDateStr } from '../../../utils/localDate';
import { MUSCLE_COLORS, DOW_LABELS } from './statsMeta';
import { styles } from './stats.styles';

/** Small hand-drawn charts used across the Stats tabs. */
export const WeeklyBarChart: React.FC<{ data: AthleteStats['weeklyVolume'] }> = ({ data }) => {
  const unit = useLiftingUnit();
  const maxVol = Math.max(...data.map(w => w.volumeKg), 1);
  return (
    <View>
      <View style={styles.barChartContainer}>
        {data.map((week, i) => {
          const h = Math.max((week.volumeKg / maxVol) * 100, week.volumeKg > 0 ? 4 : 2);
          return (
            <View key={i} style={styles.barCol}>
              {week.sessions > 0 && (
                <Text style={styles.barVolLabel}>{formatVolume(week.volumeKg, unit)}</Text>
              )}
              <View style={[
                styles.bar,
                { height: h, backgroundColor: week.volumeKg > 0 ? palette.brand[600] : palette.gray[700] },
              ]} />
              {week.sessions > 0 && <View style={styles.barDot} />}
            </View>
          );
        })}
      </View>
      <View style={styles.barLabelsRow}>
        {data.map((week, i) => (
          <Text key={i} style={styles.barDateLabel}>{week.label.split(' ')[1]}</Text>
        ))}
      </View>
      <View style={styles.barMonthRow}>
        {data.map((week, i) => (
          <Text key={i} style={styles.barMonthLabel}>
            {i === 0 || week.label.split(' ')[0] !== data[i - 1].label.split(' ')[0]
              ? week.label.split(' ')[0]
              : ''}
          </Text>
        ))}
      </View>
    </View>
  );
};

export const MuscleGroupBar: React.FC<MuscleGroup> = ({ name, volumeKg, sets, percentage }) => {
  const unit = useLiftingUnit();
  const color = MUSCLE_COLORS[name] ?? palette.brand[500];
  return (
    <View style={styles.muscleRow}>
      <View style={styles.muscleHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={[styles.muscleColorDot, { backgroundColor: color }]} />
          <Text style={styles.muscleName}>{name}</Text>
        </View>
        <Text style={styles.muscleDetail}>{percentage}% · {sets} sets · {formatVolume(volumeKg, unit)}</Text>
      </View>
      <View style={styles.muscleBarBg}>
        <View style={[styles.muscleBarFill, { width: `${percentage}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
};

export const EnergyDots: React.FC<{ value: number }> = ({ value }) => (
  <View style={{ flexDirection: 'row', gap: 4, marginTop: 4 }}>
    {[1, 2, 3, 4, 5].map(n => (
      <View key={n} style={[styles.energyDot, { backgroundColor: n <= Math.round(value) ? palette.brand[500] : palette.gray[700] }]} />
    ))}
  </View>
);

export const Heatmap: React.FC<{ data: AthleteStats['consistency']['heatmap'] }> = ({ data }) => {
  const byDate = new Map(data.map(d => [d.date, d]));
  const maxVol = Math.max(...data.map(d => d.volumeKg), 1);

  const today = new Date();
  const days: ({ date: string; vol: number; sessions: number } | null)[] = [];
  const start = new Date(today);
  start.setDate(start.getDate() - 363);
  const lead = start.getDay();
  for (let i = 0; i < lead; i++) days.push(null);
  for (let i = 0; i < 364; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = localDateStr(d);
    const hit = byDate.get(key);
    days.push({ date: key, vol: hit?.volumeKg ?? 0, sessions: hit?.sessions ?? 0 });
  }
  const weeks: typeof days[] = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));

  const cellColor = (vol: number, sessions: number) => {
    if (sessions === 0) return palette.gray[800];
    const intensity = Math.min(vol / maxVol, 1);
    if (intensity > 0.66) return palette.brand[400];
    if (intensity > 0.33) return palette.brand[600];
    return palette.brand[700] ?? palette.brand[600];
  };

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={styles.heatGrid}>
        {weeks.map((week, wi) => (
          <View key={wi} style={styles.heatCol}>
            {week.map((day, di) => (
              <View
                key={di}
                style={[styles.heatCell, { backgroundColor: day ? cellColor(day.vol, day.sessions) : 'transparent' }]}
              />
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

export const DayOfWeekBars: React.FC<{ counts: number[] }> = ({ counts }) => {
  const max = Math.max(...counts, 1);
  return (
    <View style={styles.dowRow}>
      {counts.map((c, i) => (
        <View key={i} style={styles.dowCol}>
          <Text style={styles.dowVal}>{c}</Text>
          <View style={styles.dowBarBg}>
            <View style={[styles.dowBarFill, { height: `${Math.max((c / max) * 100, c > 0 ? 8 : 0)}%` }]} />
          </View>
          <Text style={styles.dowLabel}>{DOW_LABELS[i]}</Text>
        </View>
      ))}
    </View>
  );
};

export const BodyCompMiniChart: React.FC<{ series: BodyCompositionPoint[]; pick: (p: BodyCompositionPoint) => number | null; color: string }> = ({ series, pick, color }) => {
  const vals = series.map(pick).filter((v): v is number => v != null);
  if (vals.length < 2) return null;
  const min = Math.min(...vals), max = Math.max(...vals), range = max - min || 1;
  return (
    <View style={styles.bcChart}>
      {series.map((p, i) => {
        const v = pick(p);
        const h = v != null ? Math.max(((v - min) / range) * 44, 3) : 2;
        return <View key={i} style={[styles.bcBar, { height: h, backgroundColor: v != null ? color : palette.gray[700] }]} />;
      })}
    </View>
  );
};

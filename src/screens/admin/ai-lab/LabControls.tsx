import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View, DimensionValue } from 'react-native';
import { palette, theme } from '../../../theme';
import { PHASE_COLORS } from './aiLab.constants';
import { styles } from './aiLab.styles';

export function PhaseBar({ week, total, phase }: { week: number; total: number; phase: string }) {
  const pct = Math.min(week / total, 1);
  const color = PHASE_COLORS[phase] ?? palette.brand[400];
  return (
    <View style={phasebar.track}>
      <View style={[phasebar.fill, { width: `${pct * 100}%` as DimensionValue, backgroundColor: color }]} />
      <Text style={[phasebar.label, { color }]}>{`Wk ${week}/${total}`}</Text>
    </View>
  );
}

const phasebar = StyleSheet.create({
  track: { height: 6, backgroundColor: theme.glass.fillStrong, borderRadius: 3, marginTop: 6, overflow: 'hidden' },
  fill:  { height: '100%', borderRadius: 3, position: 'absolute', left: 0 },
  label: { fontSize: 10, fontWeight: '700', textAlign: 'right', marginTop: 2 },
});

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

export function Row({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, accent ? { color: accent } : undefined]}>{value}</Text>
    </View>
  );
}

export function Btn({
  label, onPress, color, outline, loading, small, disabled,
}: {
  label: string; onPress: () => void; color?: string; outline?: boolean; loading?: boolean; small?: boolean; disabled?: boolean;
}) {
  const bg = color ?? palette.brand[600];
  return (
    <TouchableOpacity
      accessibilityRole="button"
      style={[
        styles.btn,
        small && styles.btnSmall,
        outline ? { backgroundColor: 'transparent', borderWidth: 1, borderColor: bg } : { backgroundColor: bg },
        (disabled || loading) && { opacity: 0.4 },
      ]}
      onPress={onPress}
      disabled={loading || disabled}
    >
      {loading
        ? <ActivityIndicator size="small" color={palette.white} />
        : <Text style={[styles.btnText, outline && { color: bg }]}>{label}</Text>}
    </TouchableOpacity>
  );
}

export function ChipRow<T extends string>({
  options, selected, onSelect, colorMap,
}: {
  options: readonly T[]; selected: T | null; onSelect: (v: T) => void; colorMap?: Record<string, string>;
}) {
  return (
    <View style={styles.chipRow}>
      {options.map((opt) => {
        const active = selected === opt;
        const color = colorMap?.[opt] ?? palette.brand[400];
        return (
          <TouchableOpacity
            key={opt}
            style={[
              styles.chip,
              active ? { backgroundColor: color + '33', borderColor: color } : { borderColor: palette.gray[700] },
            ]}
            onPress={() => onSelect(opt)}
            accessibilityRole="tab"
            accessibilityLabel={opt}
            accessibilityState={{ selected: active }}
          >
            <Text style={[styles.chipText, active && { color }]}>{opt}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

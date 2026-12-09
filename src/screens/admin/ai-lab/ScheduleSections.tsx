import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { adminAiService } from '../../../services/ai-coach.service';
import { PHASES, PHASE_COLORS } from './aiLab.constants';
import { Btn, ChipRow, Section } from './LabControls';
import { LabSectionProps, cycleSlots } from './labSection';
import { styles } from './aiLab.styles';

export function PhaseControlSection({ state, uid, busy, run }: LabSectionProps) {
  const [editPhase, setEditPhase] = useState<string>(state.phase ?? 'accumulation');
  const [editWeek, setEditWeek] = useState(String(state.weekInPhase));
  return (
    <Section title="Phase Control">
      <Text style={styles.fieldLabel}>Phase</Text>
      <ChipRow options={PHASES} selected={editPhase} onSelect={setEditPhase} colorMap={PHASE_COLORS} />
      <Text style={[styles.fieldLabel, { marginTop: 10 }]}>Week into phase</Text>
      <View style={styles.weekRow}>
        {[1, 2, 3, 4, 5, 6].map((w) => (
          <TouchableOpacity
            key={w}
            style={[styles.weekChip, editWeek === String(w) && styles.weekChipActive]}
            onPress={() => setEditWeek(String(w))}
            accessibilityRole="tab"
            accessibilityLabel={`Week ${w}`}
            accessibilityState={{ selected: editWeek === String(w) }}
          >
            <Text style={[styles.weekChipText, editWeek === String(w) && styles.weekChipTextActive]}>{w}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Btn
        label={`Set ${editPhase} · Wk ${editWeek}`}
        loading={busy === 'phase'}
        onPress={() => run('phase', () => adminAiService.setPhase(uid, editPhase, Number(editWeek)), 'Phase updated')}
      />
    </Section>
  );
}

export function CycleSlotSection({ state, uid, busy, run }: LabSectionProps) {
  const { sortedDays, cycleN, naturalSlot } = cycleSlots(state);
  const [editSlotOffset, setEditSlotOffset] = useState(String(state.testCycleSlotOffset ?? 0));
  return (
    <Section title="Cycle Slot Override">
      <Text style={styles.fieldLabel}>
        Effective slot: {state.cycleSlot + 1}/{cycleN}
        {sortedDays[state.cycleSlot] ? ` (${sortedDays[state.cycleSlot].slice(0, 3)})` : ''}
        {(state.testCycleSlotOffset ?? 0) !== 0 ? ` · offset +${state.testCycleSlotOffset}` : ''}
      </Text>
      <Text style={styles.fieldHint}>
        Shifts the next workout forward by N slots from the natural calendar day
        {sortedDays[naturalSlot] ? ` (${sortedDays[naturalSlot].slice(0, 3)})` : ''}. Offset 0 = no change.
      </Text>
      {sortedDays.length > 0 && (
        <Text style={styles.fieldHint}>
          {sortedDays.map((_, i) => {
            const slot = (naturalSlot + i) % cycleN;
            return `+${i} → ${sortedDays[slot].slice(0, 3)}`;
          }).join('  ·  ')}
        </Text>
      )}
      <View style={styles.weekRow}>
        {Array.from({ length: cycleN }, (_, i) => i).map((i) => {
          const slot = (naturalSlot + i) % cycleN;
          return (
            <TouchableOpacity
              accessibilityRole="button"
              key={i}
              style={[styles.weekChip, editSlotOffset === String(i) && styles.weekChipActive]}
              onPress={() => setEditSlotOffset(String(i))}
            >
              <Text style={[styles.weekChipText, editSlotOffset === String(i) && styles.weekChipTextActive]}>
                {`+${i} ${sortedDays[slot]?.slice(0, 3) ?? ''}`.trim()}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <Btn
        label={
          sortedDays[(naturalSlot + Number(editSlotOffset)) % cycleN]
            ? `Set → ${sortedDays[(naturalSlot + Number(editSlotOffset)) % cycleN].slice(0, 3)} (offset ${editSlotOffset})`
            : `Set offset → ${editSlotOffset}`
        }
        loading={busy === 'slot'}
        onPress={() => run('slot', () => adminAiService.setCycleSlot(uid, Number(editSlotOffset)), 'Slot offset updated')}
      />
    </Section>
  );
}

import React, { useState } from 'react';
import { Alert, Text, TextInput, View } from 'react-native';
import { adminAiService } from '../../../services/ai-coach.service';
import { palette } from '../../../theme';
import { FATIGUE_COLORS, FATIGUE_LEVELS, FatigueLevel } from './aiLab.constants';
import { Btn, ChipRow, Row, Section } from './LabControls';
import { LabSectionProps } from './labSection';
import { styles } from './aiLab.styles';

export function FatigueOverrideSection({ state, uid, busy, run }: LabSectionProps) {
  const [editFatigue, setEditFatigue] = useState<FatigueLevel | null>(state.fatigueOverride as FatigueLevel | null);
  return (
    <Section title="Fatigue Override">
      <Text style={styles.fieldHint}>
        Overrides real computation so you can test how GPT responds to each fatigue level.
        {state.fatigueOverride ? `\nCurrently forced: ${state.fatigueOverride.toUpperCase()}` : '\nCurrently: using real data'}
      </Text>
      <ChipRow
        options={FATIGUE_LEVELS}
        selected={editFatigue}
        onSelect={setEditFatigue}
        colorMap={FATIGUE_COLORS}
      />
      <View style={styles.btnRow}>
        <Btn
          label={editFatigue ? `Force ${editFatigue}` : 'Pick a level'}
          loading={busy === 'fatigue'}
          // Requires an explicit chip. Defaulting to 'none' here made a stray tap
          // pin the athlete to a permanent NONE override — which short-circuits
          // computeFatigueSignal entirely, so no deload can ever be raised again.
          // "Clear override" (below) is the button for going back to real data.
          disabled={!editFatigue}
          onPress={() => editFatigue && run('fatigue', () => adminAiService.setFatigue(uid, editFatigue), `Fatigue forced to ${editFatigue}`)}
        />
        <Btn
          label="Clear override"
          outline
          color={palette.gray[400]}
          loading={busy === 'fatigue-clear'}
          onPress={() => run('fatigue-clear', () => adminAiService.setFatigue(uid, null), 'Fatigue override cleared')}
        />
      </View>
    </Section>
  );
}

export function RateLimitSection({ state, uid, busy, run }: LabSectionProps) {
  return (
    <Section title="Rate Limits & Plan Generation">
      <Row
        label="Plan generations today"
        value={`${state.planRateLimitCount}/${state.planRateLimitMax}`}
        accent={state.planRateLimitCount >= state.planRateLimitMax ? palette.error[400] : palette.success[400]}
      />
      <View style={styles.btnRow}>
        <Btn
          label="Reset rate limits"
          outline
          color={palette.warning[400]}
          loading={busy === 'ratelimit'}
          onPress={() => run('ratelimit', () => adminAiService.resetRateLimit(uid), 'Rate limits reset')}
        />
        <Btn
          label="Force generate plan"
          color={palette.brand[600]}
          loading={busy === 'generate'}
          onPress={() =>
            Alert.alert(
              'Force Generate Plan',
              'This calls GPT and costs tokens. Continue?',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Generate',
                  onPress: () =>
                    run('generate', async () => {
                      const plan = await adminAiService.forceGeneratePlan(uid);
                      Alert.alert('Plan Generated', plan.slice(0, 300) + (plan.length > 300 ? '…' : ''));
                    }),
                },
              ],
            )
          }
        />
      </View>
    </Section>
  );
}

export function ErmOverrideSection({ uid, busy, run }: LabSectionProps) {
  const [editErmSqERM, setEditErmSqERM] = useState('');
  const [editErmBnERM, setEditErmBnERM] = useState('');
  const [editErmDlERM, setEditErmDlERM] = useState('');
  return (
    <Section title="eRM / 1RM Override">
      <Text style={styles.fieldHint}>Leave blank to skip. Affects load selection in next plan.</Text>
      <View style={styles.ermGrid}>
        {[
          { label: 'Squat eRM', val: editErmSqERM, set: setEditErmSqERM },
          { label: 'Bench eRM', val: editErmBnERM, set: setEditErmBnERM },
          { label: 'Deadlift eRM', val: editErmDlERM, set: setEditErmDlERM },
        ].map(({ label, val, set }) => (
          <View key={label} style={styles.ermField}>
            <Text style={styles.fieldLabel}>{label}</Text>
            <TextInput
              style={styles.input}
              value={val}
              onChangeText={set}
              keyboardType="decimal-pad"
              placeholder="kg"
              placeholderTextColor={palette.gray[600]}
            />
          </View>
        ))}
      </View>
      <Btn
        label="Apply eRM values"
        loading={busy === 'erm'}
        onPress={() =>
          run('erm', () =>
            adminAiService.setErm(uid, {
              squatERM: editErmSqERM ? Number(editErmSqERM) : undefined,
              benchERM: editErmBnERM ? Number(editErmBnERM) : undefined,
              deadliftERM: editErmDlERM ? Number(editErmDlERM) : undefined,
            }), 'eRM values updated',
          )
        }
      />
    </Section>
  );
}

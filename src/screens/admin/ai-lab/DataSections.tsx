import React from 'react';
import { Alert, View } from 'react-native';
import { adminAiService } from '../../../services/ai-coach.service';
import { palette } from '../../../theme';
import { Btn, Row, Section } from './LabControls';
import { LabSectionProps } from './labSection';
import { styles } from './aiLab.styles';

export function MemoryToolsSection({ state, uid, busy, run }: LabSectionProps) {
  return (
    <Section title="Memory Tools">
      <Row label="Hot memory" value={`${state.memoryLength} chars`} />
      <Row label="Archive" value={`${state.memoryArchiveLength} chars`} />
      <Row label="Active notes" value={String(state.activeNotesCount)} />
      <Row label="Exercise intel records" value={String(state.exerciseIntelCount)} />
      <View style={styles.btnRow}>
        <Btn
          label="Clear hot memory"
          outline
          color={palette.warning[400]}
          loading={busy === 'mem-hot'}
          onPress={() =>
            Alert.alert('Clear hot memory?', 'GPT will lose recent session observations. Archive kept.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Clear', style: 'destructive', onPress: () => run('mem-hot', () => adminAiService.clearMemory(uid, false, false)) },
            ])
          }
        />
        <Btn
          label="Clear notes"
          outline
          color={palette.warning[400]}
          loading={busy === 'mem-notes'}
          onPress={() =>
            Alert.alert('Deactivate all notes?', 'All PLATEAU, INJURY, BREAKTHROUGH etc notes will be deactivated.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Clear', style: 'destructive', onPress: () => run('mem-notes', () => adminAiService.clearMemory(uid, true, false)) },
            ])
          }
        />
      </View>
      <Btn
        label="Clear exercise intelligence"
        outline
        color={palette.error[400]}
        loading={busy === 'mem-ex'}
        onPress={() =>
          Alert.alert('Clear exercise intel?', 'Deletes all per-exercise progression data and plateau tracking for this user.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Clear', style: 'destructive', onPress: () => run('mem-ex', () => adminAiService.clearMemory(uid, false, true)) },
          ])
        }
      />
    </Section>
  );
}

/** Destructive resets — each behind its own confirm. */
export function SessionDataSection({ uid, busy, run }: LabSectionProps) {
  return (
    <Section title="Session Data">
      <Btn
        label="Clear all sessions"
        outline
        color={palette.error[400]}
        loading={busy === 'sessions'}
        onPress={() =>
          Alert.alert(
            'Clear all sessions?',
            'Deletes every completed and in-progress workout session, set logs, and resets the AI plan for this user. This cannot be undone.',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Delete',
                style: 'destructive',
                onPress: () =>
                  run('sessions', () => adminAiService.clearSessions(uid).then(() => {}), 'Sessions cleared'),
              },
            ],
          )
        }
      />
      <Btn
        label="Reset profile to beginning"
        outline
        color={palette.error[500]}
        loading={busy === 'reset-profile'}
        onPress={() =>
          Alert.alert(
            'Reset profile to beginning?',
            'Wipes all sessions, set logs, AI memory, notes, exercise intelligence, and the AI coach profile. Token usage is preserved. The user will need to redo onboarding. This cannot be undone.',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Reset',
                style: 'destructive',
                onPress: () =>
                  run('reset-profile', () => adminAiService.resetProfile(uid).then(() => {}), 'Profile reset'),
              },
            ],
          )
        }
      />
    </Section>
  );
}

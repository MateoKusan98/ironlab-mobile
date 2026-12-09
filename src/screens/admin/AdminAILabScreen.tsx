import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { adminAiService, AdminUserEntry, AdminUserState } from '../../services/ai-coach.service';
import { palette } from '../../theme';
import { apiErrorMessage } from '../../utils/apiError';
import { InlineIcon } from '../../components/ui/InlineIcon';
import { ArrowClockwise, CaretDown } from 'phosphor-react-native';
import { Btn, Section } from './ai-lab/LabControls';
import { DebugModal } from './ai-lab/DebugModal';
import { ProfileEditModal } from './ai-lab/ProfileEditModal';
import { UserPickerModal } from './ai-lab/UserPickerModal';
import { CurrentStateSection } from './ai-lab/CurrentStateSection';
import { PhaseControlSection, CycleSlotSection } from './ai-lab/ScheduleSections';
import { FatigueOverrideSection, RateLimitSection, ErmOverrideSection } from './ai-lab/OverrideSections';
import { MemoryToolsSection, SessionDataSection } from './ai-lab/DataSections';
import { LabSectionProps } from './ai-lab/labSection';
import { styles } from './ai-lab/aiLab.styles';

type RouteProps = RouteProp<RootStackParamList, 'AdminAILab'>;

export const AdminAILabScreen: React.FC = () => {
  const route = useRoute<RouteProps>();
  const { userId: initialUserId, userName: initialUserName } = route.params ?? {};

  const [users, setUsers] = useState<AdminUserEntry[]>([]);
  const [selectedUser, setSelectedUser] = useState<AdminUserEntry | null>(null);
  const [state, setState] = useState<AdminUserState | null>(null);
  // Bumped on every state load. The control sections are keyed on it, so each reload
  // re-seeds their edit fields from the fresh server state (and clears the eRM inputs).
  const [loadCount, setLoadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [debugVisible, setDebugVisible] = useState(false);
  const [profileEditVisible, setProfileEditVisible] = useState(false);
  const [showUserPicker, setShowUserPicker] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      const list = await adminAiService.getUsers();
      setUsers(list);
    } catch {
      Alert.alert('Error', 'Could not load users');
    }
  }, []);

  const loadState = useCallback(async (uid: string) => {
    setLoading(true);
    try {
      const s = await adminAiService.getState(uid);
      setState(s);
      setLoadCount((n) => n + 1);
    } catch {
      Alert.alert('Error', 'Could not load user state');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (initialUserId) {
      setSelectedUser({ id: initialUserId, email: '', name: initialUserName ?? initialUserId, role: '', hasAIProfile: true, totalSessions: 0 });
      loadState(initialUserId);
    }
  }, [initialUserId, initialUserName, loadState]);

  const run = async (key: string, fn: () => Promise<void>, successMsg?: string) => {
    setBusy(key);
    try {
      await fn();
      if (successMsg) Alert.alert('Done', successMsg);
      if (selectedUser) await loadState(selectedUser.id);
    } catch (e: unknown) {
      Alert.alert('Error', apiErrorMessage(e, 'Something went wrong'));
    } finally {
      setBusy(null);
    }
  };

  const selectUser = (u: AdminUserEntry) => {
    setSelectedUser(u);
    setShowUserPicker(false);
    loadState(u.id);
  };

  const uid = selectedUser?.id ?? '';
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.backBtn} />
        <Text style={styles.title}>AI Lab</Text>
        {selectedUser && (
          <TouchableOpacity
            onPress={() => loadState(selectedUser.id)}
            style={styles.refreshBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Refresh"
          >
            <InlineIcon icon={ArrowClockwise} style={styles.refreshText} />
          </TouchableOpacity>
        )}
      </View>

      {/* User picker */}
      <TouchableOpacity accessibilityRole="button" style={styles.userPicker} onPress={() => setShowUserPicker(true)}>
        <Text style={styles.userPickerLabel}>
          {selectedUser ? `${selectedUser.name} (${selectedUser.email})` : 'Select a user...'}
        </Text>
        <InlineIcon icon={CaretDown} style={styles.userPickerChevron} />
      </TouchableOpacity>

      <UserPickerModal
        visible={showUserPicker}
        users={users}
        onClose={() => setShowUserPicker(false)}
        onSelect={selectUser}
      />

      {!selectedUser ? (
        <View style={styles.empty}><Text style={styles.emptyText}>Select a user to begin testing</Text></View>
      ) : loading ? (
        <ActivityIndicator color={palette.brand[400]} style={{ marginTop: 60 }} />
      ) : !state ? (
        <View style={styles.empty}><Text style={styles.emptyText}>No AI profile found for this user</Text></View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          <CurrentStateSection state={state} />
          <LabControlSections key={loadCount} state={state} uid={uid} busy={busy} run={run} />

          {/* ── Athlete Profile ──────────────────────────────────────── */}
          <Section title="Athlete Profile">
            <Text style={styles.fieldHint}>
              View and fix the onboarding answers this user entered. These feed the context message GPT receives —
              correcting bad input here updates the next plan.
            </Text>
            <Btn label="Edit AI Profile" onPress={() => setProfileEditVisible(true)} />
          </Section>

          {/* ── Debug Prompt ─────────────────────────────────────────── */}
          <Section title="Debug Prompt">
            <Text style={styles.fieldHint}>
              View the exact system prompt and all context layers that will be sent to GPT for the next plan generation.
            </Text>
            <Btn label="Open Debug Prompt" onPress={() => setDebugVisible(true)} />
          </Section>

          <View style={{ height: 40 }} />
        </ScrollView>
      )}

      {selectedUser && (
        <DebugModal
          visible={debugVisible}
          onClose={() => setDebugVisible(false)}
          userId={selectedUser.id}
        />
      )}

      {selectedUser && (
        <ProfileEditModal
          visible={profileEditVisible}
          onClose={() => setProfileEditVisible(false)}
          userId={selectedUser.id}
          onSaved={() => loadState(selectedUser.id)}
        />
      )}
    </SafeAreaView>
  );
};

/** Everything that changes the user's state; remounted (re-seeded) on each state load. */
function LabControlSections(props: LabSectionProps) {
  return (
    <>
      <PhaseControlSection {...props} />
      <CycleSlotSection {...props} />
      <FatigueOverrideSection {...props} />
      <RateLimitSection {...props} />
      <ErmOverrideSection {...props} />
      <MemoryToolsSection {...props} />
      <SessionDataSection {...props} />
    </>
  );
}

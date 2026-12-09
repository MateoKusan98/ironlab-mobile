import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View, Text, TouchableOpacity } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { Icon } from 'phosphor-react-native';
import { Robot, Users, UsersThree } from 'phosphor-react-native';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { theme, palette } from '../../theme';
import { FitnessQuiz } from '../../components/ui/FitnessQuiz';
import { useExerciseName } from '../../hooks/useExerciseName';
import { EXERCISE_NAMES } from '../../i18n/exerciseNames';
import { useAiFormCheck } from './parts/useAiFormCheck';
import { useCoachFormCheck } from './parts/useCoachFormCheck';
import { useCommunityFormCheck } from './parts/useCommunityFormCheck';
import { AICheckTab, CoachCheckTab, CommunityCheckTab } from './parts/FormCheckTabs';
import { styles } from './parts/formCheck.styles';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'FormCheck'>;
};

type Tab = 'ai' | 'coach' | 'community';

const TABS: { key: Tab; icon: Icon; labelKey: string }[] = [
  { key: 'ai', icon: Robot, labelKey: 'formCheck.aiCheck' },
  { key: 'coach', icon: Users, labelKey: 'formCheck.ironlabCheck' },
  { key: 'community', icon: UsersThree, labelKey: 'formCheck.communityCheck' },
];

export const FormCheckScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const { exName } = useExerciseName();
  const [activeTab, setActiveTab] = useState<Tab>('ai');
  const ai = useAiFormCheck();
  const coach = useCoachFormCheck();
  const community = useCommunityFormCheck((postId) => navigation.navigate('PostDetail', { postId }));

  // Localized exercise catalog for the autocomplete suggestions.
  const exerciseOptions = useMemo(
    () => Array.from(new Set(EXERCISE_NAMES.map(exName))).sort((a, b) => a.localeCompare(b)),
    [exName],
  );

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    if (tab === 'coach') coach.loadMyRequests();
  };

  // While the AI reviews the lift (often 10s+), entertain the athlete with the quiz
  // instead of a button spinner. Continue (revealed once ready) returns to the
  // result that's now rendered inline on the AI tab.
  if (ai.analyzing) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <FitnessQuiz
          loading={!ai.analysisReady}
          title={t('formCheck.title')}
          subtitle={ai.video ? t('formCheck.analyzingVideo') : t('formCheck.analyzingPhoto')}
          onFinish={ai.finishWaiting}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.backBtn} />
        <Text style={styles.headerTitle}>{t('formCheck.title')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.tabRow}>
        {TABS.map(({ key, icon: TabIcon, labelKey }) => {
          const active = activeTab === key;
          return (
            <TouchableOpacity
              key={key}
              accessibilityRole="button"
              style={[styles.tab, active && styles.tabActive]}
              onPress={() => handleTabChange(key)}
            >
              <TabIcon size={16} weight={active ? 'fill' : 'bold'} color={active ? palette.brand[400] : theme.colors.textTertiary} />
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{t(labelKey)}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <KeyboardAvoidingView style={styles.keyboard} behavior="padding">
        {activeTab === 'ai' && <AICheckTab check={ai} exerciseOptions={exerciseOptions} />}
        {activeTab === 'coach' && <CoachCheckTab check={coach} exerciseOptions={exerciseOptions} />}
        {activeTab === 'community' && <CommunityCheckTab check={community} exerciseOptions={exerciseOptions} />}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

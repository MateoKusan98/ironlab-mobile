import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { theme } from '../../theme';
import { KeyboardAwareScreen } from '../../components/ui/KeyboardAwareScreen';
import { AmbientGlow } from '../../components/ui/AmbientGlow';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { LiftingUnitSection } from '../../units/LiftingUnitSection';
import { ProfileHeader } from './profile/ProfileHeader';
import { RankSection } from './profile/RankSection';
import { TrainingDaysSection } from './profile/TrainingDaysSection';
import { RestTimerSection } from './profile/RestTimerSection';
import { LanguageSection } from './profile/LanguageSection';
import { CoachTogglesSection } from './profile/CoachTogglesSection';
import { ProfileMenu } from './profile/ProfileMenu';
import { AdminLinks } from './profile/AdminLinks';
import { AccountActions } from './profile/AccountActions';

export const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { t } = useTranslation();

  return (
    <SafeAreaView style={styles.container}>
      <AmbientGlow />
      <ScreenHeader title={t('profile.title')} />
      <KeyboardAwareScreen style={styles.scroll} contentContainerStyle={styles.content}>
        <ProfileHeader />
        <RankSection onOpenBadges={() => navigation.navigate('Badges')} />
        <TrainingDaysSection />
        <RestTimerSection />
        <LanguageSection />
        <LiftingUnitSection />
        <CoachTogglesSection />
        <ProfileMenu />
        <AdminLinks />
        <AccountActions />
      </KeyboardAwareScreen>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scroll: { flex: 1 },
  content: { paddingHorizontal: theme.spacing.md, paddingBottom: 40 },
});

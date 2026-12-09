import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import type { Icon, IconWeight } from 'phosphor-react-native';
import {
  Robot, Bell, Lock, Question, Package, Camera, Trophy, Lightbulb, ChatCircleDots,
  Sparkle, Brain, ScanSmiley, TreeStructure, FileCsv,
} from 'phosphor-react-native';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { useWhatsNew } from '../../../contexts/WhatsNewContext';
import { theme, palette } from '../../../theme';
import { StrengthBlockMenuItem } from '../../ai-coach/strength-block/StrengthBlockMenuItem';
import { TrainingExportSheet } from '../training-export/TrainingExportSheet';
import { useDataExport } from './useDataExport';

type MenuRowProps = {
  icon: Icon;
  color: string;
  weight?: IconWeight;
  title: string;
  /** Rows without a sub-line are informational placeholders and render untappable. */
  sub?: string;
  onPress?: () => void;
  busy?: boolean;
  last?: boolean;
};

const MenuRow: React.FC<MenuRowProps> = ({ icon: IconCmp, color, weight = 'fill', title, sub, onPress, busy, last }) => {
  const rowStyle = [styles.menuItem, last && styles.menuItemLast];
  if (!onPress) {
    return (
      <View style={rowStyle}>
        <IconCmp size={20} weight={weight} color={color} />
        <Text style={styles.menuText}>{title}</Text>
      </View>
    );
  }
  return (
    <TouchableOpacity accessibilityRole="button" style={rowStyle} onPress={onPress} disabled={busy}>
      {busy ? (
        <ActivityIndicator size="small" color={palette.brand[400]} style={styles.busySpinner} />
      ) : (
        <IconCmp size={20} weight={weight} color={color} />
      )}
      <View style={styles.textWrap}>
        <Text style={styles.menuText}>{title}</Text>
        {sub ? <Text style={styles.sub}>{sub}</Text> : null}
      </View>
    </TouchableOpacity>
  );
};

/** Links to the rest of the app, plus the two data-export entries. */
export const ProfileMenu: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { t } = useTranslation();
  const { open: openWhatsNew } = useWhatsNew();
  const { exporting, exportData } = useDataExport();
  const [showTrainingExport, setShowTrainingExport] = useState(false);

  return (
    <View style={styles.menu}>
      <StrengthBlockMenuItem
        onPress={() => navigation.navigate('StrengthBlock')}
        styles={{ menuItem: styles.menuItem, textWrap: styles.textWrap, menuText: styles.menuText, sub: styles.sub }}
      />
      <MenuRow icon={TreeStructure} color={palette.brand[400]} title={t('pathTree.menuTitle')} sub={t('pathTree.menuSub')} onPress={() => navigation.navigate('PathTree')} />
      <MenuRow icon={Robot} color={palette.brand[400]} title={t('profile.aiCoachSettings')} sub={t('aiCoachSettings.menuSub')} onPress={() => navigation.navigate('AICoachSettings')} />
      <MenuRow icon={ScanSmiley} color={palette.error[400]} title="Progress & Body Scan" sub="Scan body fat, track photos & composition" onPress={() => navigation.navigate('Progress')} />
      <MenuRow icon={Camera} color={palette.violet[400]} title="Assess Form" sub="AI instant analysis or IronLab coach review" onPress={() => navigation.navigate('FormCheck')} />
      <MenuRow icon={Trophy} color={palette.brand[400]} title="Badges & Achievements" sub="Track your strength milestones and points" onPress={() => navigation.navigate('Badges')} />
      <MenuRow icon={Brain} color={palette.cyan[400]} title="Fitness Quiz" sub="Test your knowledge — 100+ questions & answers" onPress={() => navigation.navigate('Quiz')} />
      <MenuRow icon={ChatCircleDots} color={palette.emerald[400]} title="Messages" sub="Your direct conversations" onPress={() => navigation.navigate('Messages')} />
      <MenuRow
        icon={Bell}
        color={palette.brand[400]}
        title={t('profile.notifications')}
        sub={t('profile.notificationsSub', { defaultValue: 'Choose what IronLab tells you about' })}
        onPress={() => navigation.navigate('NotificationSettings')}
      />
      <MenuRow icon={Lock} weight="bold" color={palette.gray[400]} title={t('profile.privacy')} />
      <MenuRow icon={Question} weight="bold" color={palette.gray[400]} title={t('profile.helpSupport')} />
      <MenuRow icon={Sparkle} color={palette.brand[400]} title="What's New" sub="Latest features and improvements" onPress={openWhatsNew} />
      <MenuRow icon={Lightbulb} color={palette.warning[400]} title="Submit an Idea" sub="Share a feature suggestion with the team" onPress={() => navigation.navigate('SubmitIdea')} />
      <MenuRow
        icon={FileCsv}
        weight="bold"
        color={palette.gray[400]}
        title={t('trainingExport.menuTitle')}
        sub={t('trainingExport.menuSub')}
        onPress={() => setShowTrainingExport(true)}
      />
      <MenuRow
        icon={Package}
        weight="bold"
        color={palette.gray[400]}
        title={exporting ? t('profile.exporting') : t('profile.exportData')}
        sub="All workouts, PRs, AI profile, nutrition"
        onPress={exportData}
        busy={exporting}
        last
      />
      <TrainingExportSheet visible={showTrainingExport} onClose={() => setShowTrainingExport(false)} />
    </View>
  );
};

const styles = StyleSheet.create({
  menu: {
    backgroundColor: theme.glass.fill,
    borderRadius: theme.card.radius,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
    overflow: 'hidden',
    marginBottom: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    gap: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  menuText: { fontSize: theme.fontSize.md, color: theme.colors.text },
  menuItemLast: { borderBottomWidth: 0 },
  textWrap: { flex: 1 },
  sub: { fontSize: 11, color: palette.gray[500], marginTop: 2 },
  busySpinner: { marginRight: 14 },
});

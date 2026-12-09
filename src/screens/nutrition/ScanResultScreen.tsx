import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { X } from 'phosphor-react-native';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useAuthStore } from '../../stores/auth.store';
import { InlineIcon } from '../../components/ui/InlineIcon';
import type { BodyScanReport } from './scan-result/bodyScanReport';
import { BodyCompositionCard } from './scan-result/BodyCompositionCard';
import { MetricsGrid } from './scan-result/MetricsGrid';
import { LeveragesCard } from './scan-result/LeveragesCard';
import { WaterRetentionCard, StrategyCard, NutritionTargetsCard } from './scan-result/PlanCards';
import { styles } from './scan-result/scanResult.styles';

const HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

/** The body-scan report: composition, metrics, leverages, retention, then the plan it implies. */
export const ScanResultScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'ScanResult'>>();
  const report = route.params.analysis as BodyScanReport;
  const user = useAuthStore((s) => s.user);

  const firstName = user?.name?.split(' ')[0] || 'Athlete';
  const isFemale = user?.gender?.toLowerCase().includes('female') || false;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.closeBtn}
            hitSlop={HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel={t('a11y.close', { defaultValue: 'Close' })}
          >
            <InlineIcon icon={X} style={styles.closeText} />
          </TouchableOpacity>
          <View style={styles.aiLogo}>
            <Text style={styles.plusIcon}>+</Text>
          </View>
        </View>

        <Text style={styles.title}>{t('scanResult.title', { name: firstName })}</Text>
        <Text style={styles.subtitle}>{t('scanResult.subtitle')}</Text>

        <BodyCompositionCard report={report} isFemale={isFemale} />
        <MetricsGrid report={report} />
        {report.leverages && <LeveragesCard leverages={report.leverages} />}
        {report.waterRetention && <WaterRetentionCard retention={report.waterRetention} />}
        <StrategyCard goal={report.goal} explanation={report.explanation} />
        <NutritionTargetsCard report={report} />

        <TouchableOpacity accessibilityRole="button" style={styles.ctaBtn} onPress={() => navigation.navigate('ClientApp')}>
          <Text style={styles.ctaBtnText}>{t('scanResult.continueBtn')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

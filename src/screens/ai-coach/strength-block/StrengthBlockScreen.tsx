import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { theme, palette, alpha } from '../../../theme';
import { aiCoachService, StrengthBlock, StrengthLift } from '../../../services/ai-coach.service';
import { BlockSessionCard } from './BlockSessionCard';
import { LightWeekOfferCard } from './LightWeekOfferCard';

type Props = { navigation: NativeStackNavigationProp<RootStackParamList, 'StrengthBlock'> };

const LIFTS: StrengthLift[] = ['squat', 'bench', 'deadlift'];

/**
 * The athlete's whole strength-v2 block, every session computed ahead (GET
 * /ai-coach/strength-v2/block). Read-only: the session screen is where training happens.
 */
export const StrengthBlockScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const [block, setBlock] = useState<StrengthBlock | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  // Bumped when the athlete takes the light week, so the block re-reads its new length.
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let alive = true;
    aiCoachService.getStrengthBlock()
      .then((b) => { if (alive) setBlock(b); })
      .catch(() => { if (alive) setError(true); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [revision]);

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <View style={s.topBar}>
        <Text style={s.title}>{t('strengthBlock.title')}</Text>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel={t('a11y.close', { defaultValue: 'Close' })}
        >
          <Text style={s.close}>✕</Text>
        </TouchableOpacity>
      </View>
      {loading ? (
        <View style={s.center}><ActivityIndicator color={palette.brand[500]} /></View>
      ) : error || !block ? (
        <View style={s.center}><Text style={s.errText}>{t(error ? 'strengthBlock.error' : 'strengthBlock.notOnV2')}</Text></View>
      ) : (
        <BlockBody block={block} onLightWeekTaken={() => setRevision((r) => r + 1)} />
      )}
    </SafeAreaView>
  );
};

const BlockBody: React.FC<{ block: StrengthBlock; onLightWeekTaken: () => void }> = ({ block, onLightWeekTaken }) => {
  const { t } = useTranslation();
  const weeks = Array.from({ length: block.weeks }, (_, i) => i + 1);
  const currentWeek = block.sessions.find((x) => x.date === block.nextSessionDate)?.week;
  return (
    <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
      <View style={s.summary}>
        <Text style={s.summaryLabel}>{t(`strengthBlock.template.${block.template}`)}</Text>
        <Text style={s.summaryValue}>
          {t('strengthBlock.weekOf', { week: currentWeek ?? 1, weeks: block.weeks })}
        </Text>
        <Text style={s.tm}>
          {t('strengthBlock.trainingMax')}: {LIFTS.filter((l) => block.trainingMax[l] != null)
            .map((l) => `${t(`strengthBlock.lift.${l}`)} ${block.trainingMax[l]}`).join(' · ')} kg
        </Text>
      </View>
      {block.lightWeekOffer && <LightWeekOfferCard heldLifts={block.lightWeekOffer.heldLifts} onTaken={onLightWeekTaken} />}
      {!block.rosterChosen && <Text style={s.note}>{t('strengthBlock.rosterPending')}</Text>}
      {weeks.map((w) => {
        const sessions = block.sessions.filter((x) => x.week === w);
        return (
          <View key={w}>
            <Text style={s.weekTitle}>
              {t('strengthBlock.week', { week: w })}
              {sessions[0]?.lightWeek ? ` · ${t('strengthBlock.lightWeek')}` : ''}
            </Text>
            {sessions.map((x) => <BlockSessionCard key={x.date} session={x} isNext={x.date === block.nextSessionDate} />)}
          </View>
        );
      })}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14 },
  title: { fontSize: 22, fontWeight: '900', color: palette.white },
  close: { fontSize: 22, color: palette.gray[400] },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  errText: { color: palette.gray[500], fontSize: 14, textAlign: 'center' },
  scroll: { paddingHorizontal: 20, paddingTop: 4 },
  summary: {
    backgroundColor: alpha(palette.brand[600], 0.10), borderWidth: 1, borderColor: palette.brand[600],
    borderRadius: 16, padding: 16, marginBottom: 8,
  },
  summaryLabel: { color: palette.brand[400], fontSize: 12, fontWeight: '800', letterSpacing: 0.5, marginBottom: 4 },
  summaryValue: { color: palette.white, fontSize: 18, fontWeight: '800' },
  tm: { color: palette.gray[300], fontSize: 13, marginTop: 6 },
  note: { color: palette.gray[500], fontSize: 12, marginTop: 4, marginBottom: 4 },
  weekTitle: { color: palette.gray[300], fontSize: 14, fontWeight: '800', marginTop: 18, marginBottom: 10 },
});

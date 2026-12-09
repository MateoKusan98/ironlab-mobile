import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { palette, alpha, theme } from '../../../theme';
import { StrengthBlockRow, StrengthBlockSession } from '../../../services/ai-coach.service';

/** "Mon 14" from a YYYY-MM-DD calendar date — no time zone can move a date string. */
export function shortDate(date: string, weekdays: string[]): string {
  const [y, m, d] = date.split('-').map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d, 12)).getUTCDay();
  return `${weekdays[weekday]} ${d}`;
}

const kg = (w: number) => `${Number.isInteger(w) ? w : w.toFixed(1)} kg`;
const rowText = (r: StrengthBlockRow) => `${r.sets}×${r.reps} @ ${kg(r.weight)}`;

type Props = { session: StrengthBlockSession; isNext: boolean };

export const BlockSessionCard: React.FC<Props> = ({ session, isNext }) => {
  const { t } = useTranslation();
  const weekdays = t('strengthBlock.weekdays', { returnObjects: true }) as string[];
  return (
    <View style={[s.card, isNext && s.cardNext, session.past && s.cardPast]}>
      <View style={s.head}>
        <Text style={s.date}>{shortDate(session.date, weekdays)}</Text>
        <Text style={s.label} numberOfLines={1}>{session.label}</Text>
        {isNext && <View style={s.badge}><Text style={s.badgeText}>{t('strengthBlock.next')}</Text></View>}
      </View>
      {session.lifts.map((l) => (
        <View key={l.lift} style={s.lift}>
          <Text style={s.liftName}>
            {t(`strengthBlock.lift.${l.lift}`)} <Text style={s.dayClass}>{t(`strengthBlock.class.${l.dayClass}`)}</Text>
          </Text>
          {l.benchmark && <Text style={s.benchmark}>{t('strengthBlock.benchmark')} · {rowText(l.benchmark)}</Text>}
          {l.rows.map((r, k) => (
            <Text key={k} style={s.row}>
              {rowText(r)} <Text style={s.ceiling}>{t('strengthBlock.ceiling', { rpe: r.rpeCeiling })}</Text>
            </Text>
          ))}
        </View>
      ))}
      {session.variation && (
        <View style={s.lift}>
          <Text style={s.liftName}>{session.variation.name}</Text>
          <Text style={s.row}>{rowText(session.variation.row)}</Text>
        </View>
      )}
      {session.accessories.length > 0 && (
        <Text style={s.accessories}>{session.accessories.map((a) => `${a.name} ${a.sets}×${a.reps}`).join(' · ')}</Text>
      )}
      {session.held.length > 0 && (
        <Text style={s.held}>{t('strengthBlock.held', { count: session.held.length, lifts: session.held.map((l) => t(`strengthBlock.lift.${l}`)).join(' & ') })}</Text>
      )}
    </View>
  );
};

const s = StyleSheet.create({
  card: {
    backgroundColor: theme.glass.fill, borderWidth: 1, borderColor: theme.glass.border, borderTopColor: theme.glass.borderTop,
    borderRadius: 14, padding: 14, marginBottom: 10,
  },
  cardNext: { borderColor: palette.brand[500], backgroundColor: alpha(palette.brand[600], 0.08) },
  cardPast: { opacity: 0.5 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  date: { color: palette.white, fontSize: 14, fontWeight: '800', minWidth: 56 },
  label: { color: palette.gray[300], fontSize: 14, fontWeight: '700', flex: 1 },
  badge: { backgroundColor: palette.brand[500], borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { color: palette.black, fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
  lift: { marginTop: 6 },
  liftName: { color: palette.white, fontSize: 14, fontWeight: '700' },
  dayClass: { color: palette.gray[500], fontSize: 12, fontWeight: '600' },
  benchmark: { color: palette.brand[300], fontSize: 13, marginTop: 2 },
  row: { color: palette.gray[200], fontSize: 13, marginTop: 2 },
  ceiling: { color: palette.gray[500], fontSize: 12 },
  accessories: { color: palette.gray[400], fontSize: 12, marginTop: 10 },
  held: { color: palette.gray[400], fontSize: 12, marginTop: 8, fontStyle: 'italic' },
});

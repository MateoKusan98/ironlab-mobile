import { StyleSheet, Dimensions } from 'react-native';
import { theme, palette } from '../../../theme';

const { width } = Dimensions.get('window');

export const CARD_BG = theme.colors.card;
export const CARD_BORDER = theme.colors.cardElevated;
const TEXT_MUTED = palette.zinc[500];
/** Hex alpha suffix for a tinted badge/pill background (~13%) behind an accent colour. */
export const BADGE_TINT = '22';

export const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scroll: { padding: 20, paddingBottom: 40 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  closeBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 20, color: palette.white },
  aiLogo: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: palette.brand[600],
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: palette.brand[500],
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 8,
  },
  plusIcon: { fontSize: 26, color: palette.black, fontWeight: 'bold' },

  title: { fontSize: 22, fontWeight: 'bold', color: palette.white, marginBottom: 4 },
  subtitle: { fontSize: 14, color: TEXT_MUTED, marginBottom: 24 },

  cardSpacing: { marginBottom: 16 },
  strategyCard: { gap: 12 },

  // Ring section
  ringRow: { flexDirection: 'row', alignItems: 'center', gap: 20, marginBottom: 20 },
  ringOuter: {
    width: 130,
    height: 130,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringProgress: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.mono[11],
  },
  ringValue: { fontSize: 22, fontWeight: 'bold' },
  ringLabel: { fontSize: 10, color: TEXT_MUTED, marginTop: 2 },
  ringStats: { flex: 1, gap: 12, alignItems: 'flex-start' },
  ringStat: { gap: 2 },
  ringStatValue: { fontSize: 20, fontWeight: 'bold', color: palette.white },
  ringStatLabel: { fontSize: 12, color: TEXT_MUTED },
  ratingBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  ratingText: { fontSize: 13, fontWeight: '600' },

  // Composition bar
  compBarWrap: { gap: 10 },
  compBar: {
    height: 8,
    borderRadius: 4,
    flexDirection: 'row',
    overflow: 'hidden',
    gap: 2,
  },
  compSeg: { borderRadius: 4 },
  compLegend: { flexDirection: 'row', justifyContent: 'space-between' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 11, color: TEXT_MUTED },

  // Metrics grid
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },

  // Strategy
  strategyHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  strategyGoalBadge: {
    backgroundColor: palette.brand[600] + '33',
    color: palette.brand[400],
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    overflow: 'hidden',
  },
  strategyTitle: { fontSize: 16, fontWeight: '700', color: palette.white },
  strategyText: { fontSize: 14, color: palette.zinc[400], lineHeight: 22 },

  // Leverages
  leverageHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  leverageBuild: { fontSize: 12, color: palette.brand[400], fontWeight: '600', flexShrink: 1, textAlign: 'right', marginLeft: 8 },
  leverageRows: { gap: 12 },
  implicationList: { marginTop: 16, gap: 8, borderTopWidth: 1, borderTopColor: CARD_BORDER, paddingTop: 16 },
  implicationItem: { flexDirection: 'row', gap: 8 },
  implicationBullet: { color: palette.brand[400], fontSize: 14, fontWeight: '700', lineHeight: 20 },
  implicationText: { flex: 1, fontSize: 13, color: palette.zinc[400], lineHeight: 20 },

  // Water retention
  retentionScale: { flexDirection: 'row', gap: 6, marginBottom: 14 },
  retentionPip: { flex: 1, height: 8, borderRadius: 4 },
  retentionNote: { fontSize: 13, color: palette.zinc[400], lineHeight: 20 },

  // Nutrition targets
  sectionTitle: { fontSize: 14, fontWeight: '600', color: TEXT_MUTED, marginBottom: 12 },
  calorieRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 16 },
  calorieValue: { fontSize: 36, fontWeight: 'bold', color: palette.white },
  calorieUnit: { fontSize: 14, color: TEXT_MUTED },
  macrosRow: { flexDirection: 'row', justifyContent: 'space-between' },

  // CTA
  ctaBtn: {
    backgroundColor: palette.brand[500],
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  ctaBtnText: { fontSize: 17, fontWeight: 'bold', color: palette.black },
});

export const metricStyles = StyleSheet.create({
  cardBox: { width: (width - 50) / 2 },
  icon: { marginBottom: 8 },
  valueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 3 },
  value: { fontSize: 22, fontWeight: 'bold' },
  sub: { fontSize: 12, color: TEXT_MUTED },
  label: { fontSize: 12, color: TEXT_MUTED, marginTop: 2 },
});

export const macroStyles = StyleSheet.create({
  chip: {
    flex: 1,
    backgroundColor: palette.mono[11],
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 4,
    marginHorizontal: 2,
  },
  value: { fontSize: 18, fontWeight: 'bold' },
  label: { fontSize: 12, color: TEXT_MUTED },
});

export const leverageStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  rowLabel: { fontSize: 14, color: palette.white, fontWeight: '500', width: 70 },
  scale: { flex: 1, flexDirection: 'row', gap: 6 },
  pill: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: CARD_BORDER,
    backgroundColor: palette.mono[11],
    alignItems: 'center',
  },
  pillText: { fontSize: 11, color: TEXT_MUTED },
});

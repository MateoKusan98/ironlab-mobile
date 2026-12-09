import { StyleSheet } from 'react-native';
import { theme, palette, alpha } from '../../../theme';

export const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },


  weekNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  navArrow: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: theme.glass.fill,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
  },
  navArrowDisabled: { opacity: 0.5 },
  weekLabel: { fontSize: 15, fontWeight: '700', color: theme.colors.text },

  dayStrip: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 14,
    gap: 4,
  },
  dayCell: { flex: 1, alignItems: 'center', gap: 6 },
  dayName: { fontSize: 10, fontWeight: '700', color: palette.gray[500], letterSpacing: 0.5 },
  dayDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: palette.brand[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayDotPR: { backgroundColor: palette.warning[800] },
  dayDotCount: { fontSize: 11, fontWeight: '800', color: palette.white },
  dayDotPlanned: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: palette.brand[600],
  },
  dayDotEmpty: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.glass.fillStrong,
  },

  weekSummary: {
    flexDirection: 'row',
    marginHorizontal: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: theme.glass.fill,
    borderRadius: theme.card.radius,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
  },
  weekStat: { flex: 1, alignItems: 'center' },
  weekStatValue: { fontSize: 18, fontWeight: '800', color: palette.brand[400] },
  weekStatLabel: { fontSize: 9, fontWeight: '700', color: palette.gray[500], letterSpacing: 0.8, marginTop: 2 },

  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 40 },

  empty: { alignItems: 'center', paddingTop: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, fontWeight: '600', color: palette.gray[400], marginBottom: 6 },
  emptySubtext: { fontSize: 13, color: palette.gray[600] },

  sessionCard: {
    backgroundColor: theme.glass.fill,
    borderRadius: theme.card.radius,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
  },
  sessionCardPR: {
    borderColor: palette.warning[800],
    backgroundColor: alpha(palette.warning[900], 0.094),
  },
  cardioCard: {
    borderColor: palette.brand[800],
    backgroundColor: alpha(palette.brand[600], 0.06),
  },
  cardioPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: alpha(palette.brand[600], 0.12),
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  cardioPillText: { fontSize: 12, fontWeight: '700', color: palette.brand[400] },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  cardTopLeft: {},
  cardDay: { fontSize: 15, fontWeight: '700', color: theme.colors.text },
  cardDuration: { fontSize: 12, color: palette.gray[400], marginTop: 2 },

  prBadge: {
    backgroundColor: palette.warning[800],
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  prBadgeText: { fontSize: 12, fontWeight: '700', color: palette.warning[300] },

  cardStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 6,
  },
  cardStat: { fontSize: 13, color: palette.gray[400] },
  cardStatDot: { fontSize: 13, color: palette.gray[600] },

  cardExercises: {
    fontSize: 13,
    color: palette.gray[300],
    fontStyle: 'italic',
    marginBottom: 6,
  },

  prSetList: {
    marginTop: 6,
    gap: 3,
  },
  prSetText: {
    fontSize: 12,
    color: palette.warning[300],
    fontWeight: '600',
  },

  cardMeta: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 4,
  },
  cardMetaText: { fontSize: 12, color: palette.gray[500] },

  cardNotes: {
    fontSize: 12,
    color: palette.gray[500],
    fontStyle: 'italic',
    marginTop: 8,
  },
  loading: { marginTop: 80 },
});

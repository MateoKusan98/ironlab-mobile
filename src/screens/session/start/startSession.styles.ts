import { StyleSheet } from 'react-native';
import { theme, palette, alpha } from '../../../theme';

/** Shared by StartSessionScreen and its step / gate components. */
export const styles = StyleSheet.create({
  awaitingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 12 },
  awaitingBody: { fontSize: 15, lineHeight: 22, color: theme.colors.textSecondary, textAlign: 'center' },
  awaitingDeadline: { fontSize: 13, color: theme.colors.textTertiary, textAlign: 'center' },
  container: { flex: 1, backgroundColor: theme.colors.background },
  scroll: { padding: 20, paddingBottom: 40 },

  header: { alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  title: { fontSize: 20, fontWeight: '700', color: theme.colors.text, marginBottom: 6 },

  subtitleRow: { alignItems: 'center', marginBottom: 16, gap: 8 },
  subtitle: { textAlign: 'center', fontSize: 13, color: palette.gray[400] },
  cycleBadge: {
    backgroundColor: palette.brand[600] + '33',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: palette.brand[500],
  },
  cycleBadgeText: { fontSize: 12, fontWeight: '700', color: palette.brand[400] },

  compBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: alpha(palette.warning[500], 0.133),
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: palette.warning[700],
  },
  compBadgeCritical: {
    backgroundColor: alpha(palette.error[500], 0.153),
    borderColor: palette.error[600],
  },
  compBadgeText: { fontSize: 11, fontWeight: '700', color: palette.warning[400] },
  compBadgeTextCritical: { color: palette.error[400] },

  cardSpacing: { marginBottom: 16 },
  cardLabel: { fontSize: 11, fontWeight: '700', color: palette.gray[400], letterSpacing: 1, marginBottom: 16 },

  moodRow: { flexDirection: 'row', justifyContent: 'space-between' },
  moodBtn: {
    alignItems: 'center',
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    marginHorizontal: 2,
  },
  moodBtnActive: { backgroundColor: palette.brand[600] + '33' },
  moodEmoji: { fontSize: 26, marginBottom: 4 },
  moodName: { fontSize: 10, color: palette.gray[400], fontWeight: '600' },
  moodNameActive: { color: palette.brand[400] },

  energyValue: { fontSize: 22, fontWeight: '700', color: theme.colors.text, marginBottom: 14 },
  energyDots: { flexDirection: 'row', gap: 10 },
  dotWrap: { padding: 4 },
  dot: {
    width: 36, height: 10, borderRadius: 5,
    backgroundColor: palette.gray[600],
  },
  dotActive: { backgroundColor: palette.brand[500] },

  stepRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 4, gap: 0 },
  stepDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: palette.gray[600] },
  stepDotActive: { backgroundColor: palette.brand[500] },
  stepLine: { width: 48, height: 2, backgroundColor: palette.gray[600], marginHorizontal: 6 },

  noplanText: { fontSize: 14, color: palette.gray[400], textAlign: 'center', paddingVertical: 8 },

  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statCard: {
    flex: 1,
    backgroundColor: theme.glass.fill,
    borderRadius: theme.card.radius,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
  },
  statLabel: { fontSize: 11, fontWeight: '700', color: palette.gray[400], letterSpacing: 1, marginBottom: 12 },
  inputRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  statInput: {
    fontSize: 28, fontWeight: '700', color: theme.colors.text,
    flex: 1, padding: 0,
  },
  statUnit: { fontSize: 14, color: palette.gray[400], fontWeight: '600' },
  statCardError: { borderColor: palette.error[500], borderTopColor: palette.error[500] },
  required: { color: palette.error[500], fontSize: 11 },
  errorText: { fontSize: 10, color: palette.error[500], marginTop: 6 },

  startBtn: {
    backgroundColor: palette.brand[600],
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 8,
  },
  startBtnDisabled: { opacity: 0.6 },
  startBtnText: { fontSize: 17, fontWeight: '700', color: palette.white },

  // ── Readiness / fatigue gate modal ──
  gateOverlay: { flex: 1, backgroundColor: alpha(palette.black, 0.702), justifyContent: 'center', padding: 24 },
  gateCard: { backgroundColor: palette.gray[800], borderRadius: 20, padding: 24 },
  gateIcon: {
    alignSelf: 'center', width: 56, height: 56, borderRadius: 28,
    backgroundColor: palette.brand[600] + '33', alignItems: 'center', justifyContent: 'center', marginBottom: 14,
  },
  gateTitle: { fontSize: 19, fontWeight: '800', color: theme.colors.text, textAlign: 'center', marginBottom: 6 },
  gateSubtitle: { fontSize: 13, color: palette.gray[400], textAlign: 'center', marginBottom: 18, lineHeight: 19 },
  gateReasons: { gap: 8, marginBottom: 18 },
  gateReasonRow: { flexDirection: 'row', gap: 8 },
  gateBullet: { color: palette.brand[400], fontSize: 14, lineHeight: 20, fontWeight: '700' },
  gateReasonText: { flex: 1, fontSize: 14, color: theme.colors.text, lineHeight: 20 },
  gateQuestion: { fontSize: 14, fontWeight: '700', color: theme.colors.text, textAlign: 'center', marginBottom: 16 },
  gateAcceptBtn: { backgroundColor: palette.brand[600], borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginBottom: 10 },
  gateAcceptText: { fontSize: 15, fontWeight: '700', color: palette.white },
  gateDismissBtn: { backgroundColor: 'transparent', borderRadius: 14, paddingVertical: 13, alignItems: 'center', borderWidth: 1, borderColor: palette.gray[600] },
  gateDismissText: { fontSize: 15, fontWeight: '600', color: palette.gray[300] },

  planCard: {
    backgroundColor: theme.glass.fill,
    borderRadius: theme.card.radius,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
  },
  planRow: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: theme.glass.border },
  planExName: { fontSize: 15, fontWeight: '700', color: theme.colors.text },
  planExDetail: { fontSize: 13, color: palette.brand[400], fontWeight: '600', marginTop: 2 },
  whyBtn: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.gray[400],
    marginTop: 6,
  },
  planExCue: { fontSize: 11, color: palette.gray[500], fontStyle: 'italic', marginTop: 3 },
  coachsCall: { marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: palette.gray[700] },
  coachNoteLabel: { fontSize: 11, fontWeight: '700', color: palette.success[400], letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6 },
  coachsCallLabel: { fontSize: 11, fontWeight: '700', color: palette.brand[400], letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6 },
  coachsCallText: { fontSize: 13, lineHeight: 19, color: palette.gray[300] },
  fill: { flex: 1 },
});

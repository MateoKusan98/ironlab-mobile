import { StyleSheet } from 'react-native';
import { theme, palette, alpha } from '../../../theme';

/** Shared by the Form Check screen, its three tabs and the result cards. */
export const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: theme.colors.text },

  tabRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.glass.fillStrong,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 7,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: palette.brand[400] },
  tabLabel: { fontSize: 14, fontWeight: '600', color: theme.colors.textTertiary },
  tabLabelActive: { color: palette.brand[400] },

  scrollContent: { padding: 20 },

  hint: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    lineHeight: 19,
    marginBottom: 20,
  },

  photoGrid: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  photoThumb: { width: 90, height: 90, borderRadius: 12, overflow: 'hidden', position: 'relative' },
  photoImg: { width: '100%', height: '100%' },
  photoRemove: {
    position: 'absolute', top: 4, right: 4,
    backgroundColor: alpha(palette.black, 0.6), borderRadius: 10,
    width: 20, height: 20, alignItems: 'center', justifyContent: 'center',
  },
  photoAdd: {
    width: 90, height: 90, borderRadius: 12,
    borderWidth: 1.5, borderColor: theme.colors.border, borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center', gap: 4,
  },
  photoAddLabel: { fontSize: 11, color: palette.gray[500], fontWeight: '500' },

  videoPickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
    marginBottom: 20,
  },
  videoPickLabel: { fontSize: 13, fontWeight: '600', color: palette.brand[400] },

  inputLabel: { fontSize: 12, fontWeight: '600', color: theme.colors.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },
  input: {
    backgroundColor: theme.colors.backgroundTertiary,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: theme.colors.text,
    fontSize: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  inputMulti: { height: 80, textAlignVertical: 'top', paddingTop: 12 },

  primaryBtn: {
    backgroundColor: palette.brand[500],
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 8,
  },
  primaryBtnDisabled: { opacity: 0.45 },
  primaryBtnText: { fontSize: 15, fontWeight: '700', color: palette.black },

  tipCard: {
    backgroundColor: palette.brand[950],
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.brand[900],
    padding: 14,
    marginBottom: 16,
  },
  tipHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  tipTitle: { fontSize: 13, fontWeight: '700', color: palette.brand[300] },
  tipBody: { fontSize: 13, color: theme.colors.textSecondary, lineHeight: 19 },

  communityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingHorizontal: 4,
  },
  communityNoteText: { flex: 1, fontSize: 12, color: theme.colors.textTertiary, lineHeight: 17 },

  // Result card
  resultCard: {
    backgroundColor: theme.glass.fill,
    borderRadius: 16,
    padding: 18,
    marginTop: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 0,
  },
  resultHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 16 },
  resultExercise: { fontSize: 17, fontWeight: '800', color: theme.colors.text, marginBottom: 6 },
  resultOverall: { fontSize: 13, color: theme.colors.textSecondary, lineHeight: 18 },
  scoreRing: {
    width: 60, height: 60, borderRadius: 30, borderWidth: 3,
    alignItems: 'center', justifyContent: 'center',
  },
  scoreNumber: { fontSize: 20, fontWeight: '800' },
  scoreDenom: { fontSize: 10, color: theme.colors.textTertiary, marginTop: -2 },

  divider: { height: 1, backgroundColor: theme.colors.border, marginVertical: 14 },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: theme.colors.textTertiary, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 10 },

  breakdownRow: { flexDirection: 'row', gap: 10, marginBottom: 10, alignItems: 'flex-start' },
  breakdownCategory: { fontSize: 13, fontWeight: '700', color: theme.colors.text, marginBottom: 2 },
  breakdownFeedback: { fontSize: 12, color: theme.colors.textSecondary, lineHeight: 17 },

  cueRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 6 },
  cueDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: palette.error[500], marginTop: 6 },
  cueText: { flex: 1, fontSize: 13, color: theme.colors.text, lineHeight: 18 },

  // Coach tab
  mediaPickerBtn: {
    borderWidth: 1.5, borderColor: theme.colors.border, borderStyle: 'dashed',
    borderRadius: 16, paddingVertical: 32, alignItems: 'center', gap: 6, marginBottom: 20,
  },
  mediaPickerLabel: { fontSize: 15, fontWeight: '600', color: theme.colors.text },
  mediaPickerSub: { fontSize: 12, color: theme.colors.textTertiary },

  mediaPreview: {
    height: 200, borderRadius: 16, overflow: 'hidden', marginBottom: 20, position: 'relative',
    backgroundColor: theme.colors.backgroundTertiary,
  },
  mediaImg: { width: '100%', height: '100%' },
  videoPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  videoLabel: { fontSize: 14, fontWeight: '600', color: theme.colors.textSecondary },
  mediaRemove: {
    position: 'absolute', top: 10, right: 10,
    backgroundColor: alpha(palette.black, 0.65), borderRadius: 12,
    width: 28, height: 28, alignItems: 'center', justifyContent: 'center',
  },

  sectionTitle: { fontSize: 15, fontWeight: '700', color: theme.colors.text, marginBottom: 12 },

  coachCard: {
    backgroundColor: theme.glass.fill,
    borderRadius: 14, padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: theme.colors.border,
  },
  coachCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  coachCardExercise: { fontSize: 15, fontWeight: '700', color: theme.colors.text },
  statusBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  statusPending: { backgroundColor: alpha(palette.warning[800], 0.2) },
  statusReviewed: { backgroundColor: alpha(palette.success[900], 0.2) },
  statusText: { fontSize: 11, fontWeight: '700', color: theme.colors.textSecondary },
  coachCardNotes: { fontSize: 12, color: theme.colors.textTertiary, fontStyle: 'italic', marginBottom: 4 },
  coachCardDate: { fontSize: 11, color: theme.colors.textTertiary },
  coachResponseBox: {
    marginTop: 10, backgroundColor: theme.colors.backgroundTertiary,
    borderRadius: 10, padding: 10, borderLeftWidth: 3, borderLeftColor: palette.brand[500],
  },
  coachResponseLabel: { fontSize: 11, fontWeight: '700', color: palette.brand[400], marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.4 },
  coachResponseText: { fontSize: 13, color: theme.colors.text, lineHeight: 18 },

  tabBottomSpacer: { height: 60 },
  requestsLoading: { marginTop: 16 },
  communityVideo: { height: '100%', borderRadius: 16 },
  headerSpacer: { width: 40 },
  keyboard: { flex: 1 },
});

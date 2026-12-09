import { StyleSheet } from 'react-native';
import { theme, palette } from '../../theme';

/** Styles shared by AICoachPlanScreen and its PlanHeader. */
export const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },

  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: theme.colors.text },
  headerSub: { fontSize: 11, color: palette.gray[500], marginTop: 1 },
  debugBtn: {
    width: 34, height: 34, borderRadius: 8,
    backgroundColor: theme.glass.fillStrong, alignItems: 'center', justifyContent: 'center',
    marginRight: 8,
  },
  regenBtn: {
    paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: 999, borderWidth: 1, borderColor: theme.glass.border,
    backgroundColor: theme.glass.fill,
  },
  regenBtnDisabled: { opacity: 0.45 },
  regenBtnText: { fontSize: 12, color: palette.gray[400], fontWeight: '600' },
  regenBtnTextDisabled: { color: palette.gray[600] },

  noteRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 16, paddingVertical: 10,
  },
  noteInput: {
    flex: 1, fontSize: 13, color: theme.colors.text,
    backgroundColor: theme.glass.fill, borderRadius: 12,
    paddingHorizontal: 12, paddingVertical: 8,
    borderWidth: 1, borderColor: theme.glass.border,
  },
  noteGenerateBtn: {
    backgroundColor: palette.brand[600], borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 9,
  },
  noteGenerateBtnText: { fontSize: 13, fontWeight: '700', color: palette.white },

  hub: { paddingHorizontal: 16, paddingTop: 4, gap: 8 },
  footer: { padding: 16, gap: 10 },
  startBtn: {
    backgroundColor: palette.brand[600], borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
  },
  startBtnText: { fontSize: 15, fontWeight: '700', color: palette.white },
  chatBtn: {
    borderRadius: 14, borderWidth: 1, borderColor: theme.glass.border, borderTopColor: theme.glass.borderTop,
    backgroundColor: theme.glass.fill, paddingVertical: 14, alignItems: 'center',
  },
  chatBtnText: { fontSize: 14, fontWeight: '600', color: palette.gray[300] },

});

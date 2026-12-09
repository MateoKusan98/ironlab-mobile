import { StyleSheet } from 'react-native';
import { palette, theme } from '../../../theme';

/** Shared by the AI Lab screen and its section components. */
export const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: theme.colors.background },
  header:      { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  backBtn:     { padding: 4, marginRight: 10 },
  title:       { flex: 1, fontSize: 20, fontWeight: '700', color: theme.colors.text },
  refreshBtn:  { padding: 4 },
  refreshText: { fontSize: 22, color: palette.brand[400] },

  userPicker:       { marginHorizontal: 16, marginBottom: 10, backgroundColor: palette.gray[900], borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: palette.gray[700], flexDirection: 'row', alignItems: 'center' },
  userPickerLabel:  { flex: 1, fontSize: 14, color: theme.colors.text },
  userPickerChevron:{ fontSize: 14, color: palette.gray[500] },

  empty:     { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: palette.gray[500], fontSize: 15 },

  scroll: { paddingHorizontal: 16, paddingBottom: 20 },

  section:      { backgroundColor: palette.gray[900], borderRadius: 12, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: palette.gray[800] },
  sectionTitle: { fontSize: 11, fontWeight: '700', color: palette.brand[400], textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },

  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  statCell: { flex: 1, minWidth: '45%', backgroundColor: theme.glass.fill, borderRadius: 8, padding: 10, borderWidth: 1, borderColor: theme.glass.border, borderTopColor: theme.glass.borderTop },
  statBig:  { fontSize: 18, fontWeight: '800', color: theme.colors.text },
  statOf:   { fontSize: 13, fontWeight: '400', color: palette.gray[500] },
  statSub:  { fontSize: 10, color: palette.gray[500], marginTop: 2 },

  row:       { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: palette.gray[800] },
  rowLabel:  { fontSize: 13, color: palette.gray[400] },
  rowValue:  { fontSize: 13, fontWeight: '600', color: theme.colors.text },

  evidenceBox:  { marginTop: 8, backgroundColor: palette.gray[800], borderRadius: 8, padding: 10 },
  evidenceItem: { fontSize: 11, color: palette.gray[400], marginBottom: 3 },

  fieldLabel: { fontSize: 11, fontWeight: '600', color: palette.gray[400], textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  fieldHint:  { fontSize: 12, color: palette.gray[500], marginBottom: 10, lineHeight: 17 },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  chip:    { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: palette.gray[700], backgroundColor: palette.gray[800] },
  chipText:{ fontSize: 12, color: palette.gray[400] },

  weekRow:       { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  weekChip:      { width: 44, height: 34, borderRadius: 8, borderWidth: 1, borderColor: palette.gray[700], backgroundColor: palette.gray[800], alignItems: 'center', justifyContent: 'center' },
  weekChipActive:{ borderColor: palette.brand[500], backgroundColor: palette.brand[600] + '33' },
  weekChipText:  { fontSize: 12, color: palette.gray[400] },
  weekChipTextActive: { color: palette.brand[300], fontWeight: '700' },

  btnRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  btn:    { flex: 1, paddingVertical: 11, borderRadius: 10, alignItems: 'center', justifyContent: 'center', minHeight: 42 },
  btnSmall: { paddingVertical: 7, minHeight: 34 },
  btnText:  { fontSize: 13, fontWeight: '700', color: palette.white },

  ermGrid:  { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  ermField: { width: '47%' },
  input: {
    backgroundColor: theme.glass.fillStrong, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 9,
    color: theme.colors.text, fontSize: 14, borderWidth: 1, borderColor: theme.glass.border,
  },
});

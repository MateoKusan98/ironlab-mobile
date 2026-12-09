import { StyleSheet } from 'react-native';
import { theme } from '../../../theme';

/** Spacing and the icon + title header shared by the Home dashboard's <Card>s. */
export const homeCardStyles = StyleSheet.create({
  // Spacing only — the surface itself comes from <Card>.
  cardSpacing: { marginBottom: 12 },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 8,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.text, flex: 1 },
});

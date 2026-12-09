import { StyleSheet } from 'react-native';
import { theme, palette } from '../../../theme';

/** The glass card every Profile settings section sits in, shared so the sections line up. */
export const cardStyles = StyleSheet.create({
  section: {
    backgroundColor: theme.glass.fill,
    borderRadius: theme.card.radius,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: palette.brand[400],
    letterSpacing: 1,
    marginBottom: 6,
  },
  sectionSub: {
    fontSize: 12,
    color: palette.gray[400],
    marginBottom: 16,
    lineHeight: 18,
  },
});

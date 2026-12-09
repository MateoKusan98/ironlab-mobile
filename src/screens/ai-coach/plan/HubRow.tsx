import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { CaretRight, type Icon } from 'phosphor-react-native';
import { theme, palette } from '../../../theme';
import { HUB_CARD } from './planSheet.styles';

/** A plain entry in the plan hub (coach memory, set a test date, take a break): glass card, icon, chevron. */
export const HubRow: React.FC<{ icon: Icon; label: string; onPress: () => void }> = ({ icon: IconComponent, label, onPress }) => (
  <TouchableOpacity accessibilityRole="button" accessibilityLabel={label} style={styles.row} onPress={onPress} activeOpacity={0.75}>
    <IconComponent size={18} weight="duotone" color={palette.brand[400]} />
    <Text style={styles.label} numberOfLines={2}>{label}</Text>
    <CaretRight size={14} weight="bold" color={palette.gray[600]} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    ...HUB_CARD,
    backgroundColor: theme.glass.fill,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
  },
  label: { flex: 1, fontSize: 13, color: palette.gray[300], fontWeight: '600' },
});

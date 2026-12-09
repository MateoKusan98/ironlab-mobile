import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ArrowRight, type Icon } from 'phosphor-react-native';
import { theme, palette } from '../../../theme';
import { GlassIcon } from '../../../components/ui/GlassIcon';

interface Props {
  icon: Icon;
  title: string;
  subtitle: string;
  onPress: () => void;
  /** Accent of the icon tile; brand orange unless the row belongs to another area (form check, admin). */
  color?: string;
}

/** One tappable glass row on the Workouts tab: icon tile, title over subtitle, chevron. */
export const ActionRow: React.FC<Props> = ({ icon, title, subtitle, onPress, color = palette.brand[400] }) => (
  <TouchableOpacity accessibilityRole="button" accessibilityLabel={title} style={styles.row} onPress={onPress} activeOpacity={0.75}>
    <GlassIcon icon={icon} color={color} size={44} />
    <View style={styles.text}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
    <ArrowRight size={16} weight="bold" color={palette.gray[500]} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    marginBottom: 10,
    backgroundColor: theme.glass.fill,
    borderRadius: theme.card.radius,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
  },
  text: { flex: 1 },
  title: { fontSize: 15, fontWeight: '700', color: palette.white, marginBottom: 2 },
  subtitle: { fontSize: 12, color: palette.gray[400] },
});

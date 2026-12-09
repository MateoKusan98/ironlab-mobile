import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../theme';

interface Props {
  title: string;
  /** Shown as a small uppercase kicker ABOVE the title (a date, a section name). */
  subtitle?: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
}

/**
 * Top-of-screen header: avatar/leading slot, a left-aligned title with an
 * optional kicker above it, and trailing actions. Left-aligned and heavy on
 * purpose — a centred 17pt title read as a default navigation bar.
 */
export const ScreenHeader: React.FC<Props> = ({ title, subtitle, left, right }) => (
  <View style={styles.header}>
    {left ? <View style={styles.leading}>{left}</View> : null}
    <View style={styles.titleBlock}>
      {subtitle ? <Text style={styles.kicker} numberOfLines={1}>{subtitle}</Text> : null}
      <Text style={styles.title} numberOfLines={1} accessibilityRole="header">{title}</Text>
    </View>
    {right ? <View style={styles.trailing}>{right}</View> : null}
  </View>
);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 14,
    gap: 12,
  },
  leading: { alignItems: 'center', justifyContent: 'center' },
  titleBlock: { flex: 1 },
  trailing: { alignItems: 'center', justifyContent: 'center' },
  kicker: {
    ...theme.kicker,
    color: theme.colors.textSecondary,
    marginBottom: 2,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.colors.text,
    letterSpacing: -0.5,
  },
});

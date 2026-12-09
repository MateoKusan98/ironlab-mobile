import React from 'react';
import { View, Text } from 'react-native';
import { palette } from '../../../theme';
import { Card } from '../../../components/ui';
import { styles } from './stats.styles';

/** Section and headline-number building blocks shared by every Stats tab. */
export const SectionCard: React.FC<{ title: string; children: React.ReactNode; accentColor?: string; subtitle?: string }> = ({
  title, children, accentColor, subtitle,
}) => (
  <Card style={styles.cardSpacing}>
    <View style={styles.sectionTitleRow}>
      {accentColor && <View style={[styles.sectionAccent, { backgroundColor: accentColor }]} />}
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
    {subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
    {children}
  </Card>
);

export const HeroStat: React.FC<{ label: string; value: string | number; sub?: string; accent?: boolean }> = ({
  label, value, sub, accent,
}) => (
  <View style={styles.heroStat}>
    <Text style={[styles.heroValue, accent && { color: palette.brand[400] }]}>{value}</Text>
    {sub && <Text style={styles.heroSub}>{sub}</Text>}
    <Text style={styles.heroLabel}>{label}</Text>
  </View>
);

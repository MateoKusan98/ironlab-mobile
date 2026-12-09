import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ArrowRight, Robot } from 'phosphor-react-native';
import { theme, palette } from '../../../theme';
import { GlassIcon } from '../../../components/ui/GlassIcon';

interface Props {
  kicker: string;
  title: string;
  cta: string;
  onPress: () => void;
}

/**
 * The coach entry at the top of the Workouts tab: brand-tinted glass, the one
 * surface on the screen meant to pull the eye. Replaced a solid orange slab
 * with a robot glyph clipped off its corner.
 */
export const CoachHeroCard: React.FC<Props> = ({ kicker, title, cta, onPress }) => (
  <TouchableOpacity accessibilityRole="button" accessibilityLabel={title} style={styles.card} onPress={onPress} activeOpacity={0.8}>
    <View style={styles.body}>
      <Text style={styles.kicker}>{kicker}</Text>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.cta}>
        <Text style={styles.ctaText}>{cta}</Text>
        <ArrowRight size={13} weight="bold" color={palette.black} />
      </View>
    </View>
    <GlassIcon icon={Robot} size={64} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 20,
    paddingVertical: 22,
    backgroundColor: theme.glass.brandFill,
    borderRadius: theme.card.radius,
    borderWidth: 1,
    borderColor: theme.glass.brandBorder,
  },
  body: { flex: 1 },
  kicker: { ...theme.kicker, color: palette.brand[400], marginBottom: 6 },
  title: { color: palette.white, fontSize: 18, fontWeight: '800', lineHeight: 23, marginBottom: 14 },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: palette.brand[500],
  },
  ctaText: { color: palette.black, fontSize: 13, fontWeight: '700' },
});

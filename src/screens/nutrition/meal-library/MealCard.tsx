import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { theme, palette } from '../../../theme';
import { MyMeal } from '@shared';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { ForkKnife, X } from 'phosphor-react-native';

interface Props {
  meal: MyMeal;
  onOpen: () => void;
  onDelete: () => void;
}

const hasSwaps = (meal: MyMeal) => (meal.components ?? []).some((c) => c.options.length > 1);

export const MealCard: React.FC<Props> = ({ meal, onOpen, onDelete }) => {
  const { t } = useTranslation();
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={t('myMeals.openA11y', { name: meal.name })}
    >
      {meal.image ? (
        <Image source={{ uri: meal.image }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]}>
          <InlineIcon icon={ForkKnife} style={styles.imageEmoji} />
        </View>
      )}
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>{meal.name}</Text>
        <View style={styles.macroRow}>
          <Text style={styles.kcal}>{meal.calories} kcal</Text>
          <Text style={styles.macro}>P {meal.protein}g</Text>
          <Text style={styles.macro}>C {meal.carbs}g</Text>
          <Text style={styles.macro}>F {meal.fat}g</Text>
        </View>
        {hasSwaps(meal) && <Text style={styles.badge}>{t('myMeals.swappable')}</Text>}
      </View>
      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={onDelete}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessibilityRole="button"
        accessibilityLabel={t('a11y.deleteMeal', { defaultValue: 'Delete meal' })}
      >
        <InlineIcon icon={X} style={styles.deleteText} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.cardElevated,
    overflow: 'hidden',
  },
  image: { width: 80, height: 80 },
  imagePlaceholder: { backgroundColor: theme.colors.backgroundTertiary, alignItems: 'center', justifyContent: 'center' },
  imageEmoji: { fontSize: 32 },
  body: { flex: 1, paddingHorizontal: 12, paddingVertical: 10, gap: 6 },
  name: { color: palette.white, fontWeight: '700', fontSize: 14 },
  macroRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  kcal: { color: palette.brand[400], fontSize: 12, fontWeight: '700' },
  macro: { color: palette.mono[88], fontSize: 11 },
  badge: {
    alignSelf: 'flex-start',
    color: palette.brand[400],
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  deleteBtn: {
    width: 28,
    height: 28,
    marginRight: 12,
    borderRadius: 14,
    backgroundColor: theme.colors.cardElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: { color: palette.mono[88], fontSize: 12, fontWeight: '700' },
});

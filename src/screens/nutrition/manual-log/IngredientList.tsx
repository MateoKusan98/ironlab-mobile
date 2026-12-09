import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { theme, palette } from '../../../theme';
import { optionLabel } from '@shared';
import { DraftIngredient } from './draftIngredients';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { X } from 'phosphor-react-native';

interface Props {
  ingredients: DraftIngredient[];
  onRemove: (key: string) => void;
}

export const IngredientList: React.FC<Props> = ({ ingredients, onRemove }) => {
  const { t } = useTranslation();
  if (ingredients.length === 0) return null;
  return (
    <View style={styles.list}>
      {ingredients.map((ing) => (
        <View key={ing.key} style={styles.item}>
          <View style={styles.text}>
            <Text style={styles.name}>
              {optionLabel({ id: ing.key, quantity: ing.quantity ?? null, unit: ing.unit ?? null, ...ing })}
            </Text>
            <Text style={styles.details}>
              {ing.calories} kcal • P {ing.protein}g • C {ing.carbs}g • F {ing.fat}g
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => onRemove(ing.key)}
            style={styles.removeBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={t('manualFood.removeIngredient')}
          >
            <InlineIcon icon={X} style={styles.removeIcon} />
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  list: { marginBottom: 16, gap: 10 },
  item: {
    backgroundColor: theme.colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: theme.colors.cardElevated,
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: { flex: 1 },
  name: { color: palette.white, fontWeight: 'bold', fontSize: 14 },
  details: { color: palette.brand[500], fontSize: 12, marginTop: 4, fontWeight: '600' },
  removeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: theme.colors.cardElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeIcon: { color: palette.white, fontSize: 12, fontWeight: 'bold' },
});

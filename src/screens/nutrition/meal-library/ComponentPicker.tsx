import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { theme, palette } from '../../../theme';
import { MealComponent, MealOption, optionLabel } from '@shared';
import { AddOptionRow } from './AddOptionRow';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { X, CaretDown, CaretUp } from 'phosphor-react-native';

interface Props {
  component: MealComponent;
  selectedOptionId: string;
  expanded: boolean;
  onToggle: () => void;
  onSelect: (optionId: string) => void;
  onAddOption: (option: MealOption) => Promise<void>;
  onRemoveOption: (optionId: string) => void;
}

/** One part of the plate: shows the current pick, expands to swap or add an option. */
export const ComponentPicker: React.FC<Props> = ({
  component, selectedOptionId, expanded, onToggle, onSelect, onAddOption, onRemoveOption,
}) => {
  const { t } = useTranslation();
  const selected = component.options.find((o) => o.id === selectedOptionId) ?? component.options[0];
  const swapped = selected.id !== component.defaultOptionId;

  return (
    <View style={[styles.card, swapped && styles.cardSwapped]}>
      <TouchableOpacity
        style={styles.summary}
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
      >
        <View style={styles.summaryText}>
          <Text style={styles.current} numberOfLines={2}>{optionLabel(selected)}</Text>
          <Text style={styles.kcal}>{Math.round(selected.calories)} kcal</Text>
        </View>
        <InlineIcon icon={expanded ? CaretUp : CaretDown} style={styles.chevron} />
      </TouchableOpacity>

      {expanded && (
        <View style={styles.options}>
          {component.options.map((option) => {
            const isSelected = option.id === selected.id;
            const isDefault = option.id === component.defaultOptionId;
            return (
              <View key={option.id} style={styles.optionRow}>
                <TouchableOpacity
                  style={styles.optionMain}
                  onPress={() => onSelect(option.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                >
                  <View style={[styles.radio, isSelected && styles.radioOn]} />
                  <Text style={styles.optionName} numberOfLines={2}>{optionLabel(option)}</Text>
                  <Text style={styles.optionMacros}>
                    {Math.round(option.calories)} kcal · P {Math.round(option.protein)}
                  </Text>
                </TouchableOpacity>
                {isDefault ? (
                  <Text style={styles.savedTag}>{t('myMeals.savedOption')}</Text>
                ) : (
                  <TouchableOpacity
                    onPress={() => onRemoveOption(option.id)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityRole="button"
                    accessibilityLabel={t('myMeals.removeOptionA11y', { name: option.name })}
                  >
                    <InlineIcon icon={X} style={styles.remove} />
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
          <AddOptionRow onAdd={onAddOption} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.colors.cardElevated,
  },
  cardSwapped: { borderColor: palette.brand[700] },
  summary: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  summaryText: { flex: 1, gap: 2 },
  current: { color: palette.white, fontSize: 15, fontWeight: '600' },
  kcal: { color: palette.zinc[500], fontSize: 12 },
  chevron: { color: palette.zinc[400], fontSize: 16 },
  options: { paddingHorizontal: 14, paddingBottom: 14, gap: 4 },
  optionRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  optionMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  radio: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: palette.zinc[500] },
  radioOn: { borderColor: palette.brand[500], backgroundColor: palette.brand[500] },
  optionName: { flex: 1, color: palette.zinc[200], fontSize: 14 },
  optionMacros: { color: palette.zinc[500], fontSize: 12 },
  savedTag: { color: palette.zinc[500], fontSize: 10, fontWeight: '700', textTransform: 'uppercase', width: 48, textAlign: 'right' },
  remove: { color: palette.mono[88], fontSize: 13, fontWeight: '700', width: 48, textAlign: 'right' },
});

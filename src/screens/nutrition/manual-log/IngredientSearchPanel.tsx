import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { theme, palette } from '../../../theme';
import { TextInput, Button } from '../../../components/ui';
import { IngredientSearchResult } from '@shared';
import { useIngredientSearch } from '../../../hooks/useNutrition';
import { DraftIngredient, fromUsda } from './draftIngredients';
import { MagnifyingGlass } from 'phosphor-react-native';

/** Wait for a pause in typing before hitting the USDA search. */
const SEARCH_DEBOUNCE_MS = 800;
const MAX_RESULTS_SHOWN = 5;
const DEFAULT_GRAMS = '100';

interface Props {
  onAdd: (ingredient: DraftIngredient) => void;
}

/** Search the USDA database, pick a food, give the grams. */
export const IngredientSearchPanel: React.FC<Props> = ({ onAdd }) => {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [picked, setPicked] = useState<IngredientSearchResult | null>(null);
  const [grams, setGrams] = useState(DEFAULT_GRAMS);

  useEffect(() => {
    const handle = setTimeout(() => setDebouncedQuery(query), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(handle);
  }, [query]);

  const { data: results, isFetching } = useIngredientSearch(debouncedQuery);

  const add = () => {
    if (!picked) return;
    const g = Number(grams.trim().replace(',', '.'));
    if (!Number.isFinite(g) || g <= 0) {
      Alert.alert(t('common.error'), t('manualFood.invalidGrams'));
      return;
    }
    onAdd(fromUsda(picked, g));
    setPicked(null);
    setQuery('');
    setGrams(DEFAULT_GRAMS);
  };

  if (picked) {
    return (
      <View style={styles.prompt}>
        <Text style={styles.promptLabel}>{t('manualFood.amountOf', { name: picked.description })}</Text>
        <View style={styles.row}>
          <View style={styles.gramsField}>
            <TextInput label={t('manualFood.grams')} value={grams} onChangeText={setGrams} keyboardType="decimal-pad" />
          </View>
          <Button label={t('myMeals.add')} onPress={add} style={styles.addBtn} />
        </View>
        <TouchableOpacity accessibilityRole="button" onPress={() => setPicked(null)} style={styles.cancel}>
          <Text style={styles.cancelText}>{t('common.cancel')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <>
      <TextInput
        label={t('nutrition.searchIngredients')}
        value={query}
        onChangeText={setQuery}
        placeholder={t('manualFood.searchPlaceholder')}
        leftIcon={<MagnifyingGlass size={18} color={palette.gray[500]} />}
      />
      {isFetching ? (
        <ActivityIndicator color={palette.brand[500]} style={styles.loader} />
      ) : results && query.length >= 2 && (
        <View style={styles.results}>
          {results.length === 0 && <Text style={styles.noResults}>{t('manualFood.noResults')}</Text>}
          {results.slice(0, MAX_RESULTS_SHOWN).map((res) => (
            <TouchableOpacity accessibilityRole="button" key={res.fdcId} style={styles.result} onPress={() => setPicked(res)}>
              <Text style={styles.resultName} numberOfLines={1}>{res.description}</Text>
              <Text style={styles.resultDetails}>{t('manualFood.per100g', { kcal: Math.round(res.calories) })}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  loader: { marginTop: 10 },
  results: {
    backgroundColor: theme.colors.card,
    borderRadius: 12,
    padding: 10,
    marginTop: 8,
    borderWidth: 1,
    borderColor: theme.colors.cardElevated,
  },
  result: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: theme.colors.cardElevated },
  resultName: { color: palette.white, fontWeight: 'bold', fontSize: 14 },
  resultDetails: { color: palette.gray[500], fontSize: 12, marginTop: 2 },
  noResults: { color: palette.gray[500], textAlign: 'center', paddingVertical: 10 },
  prompt: {
    backgroundColor: theme.colors.card,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.brand[500],
  },
  promptLabel: { color: palette.white, fontSize: 16, fontWeight: 'bold', marginBottom: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  gramsField: { flex: 1, marginRight: 10 },
  addBtn: { marginTop: 28 },
  cancel: { marginTop: 10 },
  cancelText: { color: palette.gray[500], textAlign: 'center' },
});

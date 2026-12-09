import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { palette } from '../../../theme';
import { TextInput } from '../../../components/ui/TextInput';
import { useDeleteMyMeal, useMyMeals } from '../../../hooks/useMealLibrary';
import { MyMeal } from '@shared';
import { MealCard } from './MealCard';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { ForkKnife, X } from 'phosphor-react-native';

/**
 * The athlete's saved meals. Replaces both the old Browse Meals screen (which
 * only ever listed these same meals, dressed in a stock photo and a random
 * rating) and the old My Meals screen (which nothing navigated to).
 */
export const MealLibraryScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { data: meals, isLoading, isRefetching, refetch, isError } = useMyMeals();
  const deleteMeal = useDeleteMyMeal();
  const [query, setQuery] = useState('');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? (meals ?? []).filter((m) => m.name.toLowerCase().includes(q)) : (meals ?? []);
  }, [meals, query]);

  const confirmDelete = (meal: MyMeal) => {
    Alert.alert(t('myMeals.removeTitle'), t('myMeals.removeMsg', { name: meal.name }), [
      { text: t('myMeals.cancel'), style: 'cancel' },
      {
        text: t('myMeals.remove'),
        style: 'destructive',
        onPress: () => deleteMeal.mutate(meal.id, {
          onError: () => Alert.alert(t('common.error'), t('myMeals.removeError')),
        }),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerSide} />
        <Text style={styles.title}>{t('myMeals.title')}</Text>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.headerSide}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={t('a11y.close', { defaultValue: 'Close' })}
        >
          <InlineIcon icon={X} style={styles.closeText} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator color={palette.brand[400]} style={styles.loader} />
      ) : isError ? (
        <Text style={styles.message}>{t('myMeals.loadError')}</Text>
      ) : (meals ?? []).length === 0 ? (
        <View style={styles.empty}>
          <InlineIcon icon={ForkKnife} style={styles.emptyEmoji} />
          <Text style={styles.emptyTitle}>{t('myMeals.noMeals')}</Text>
          <Text style={styles.emptySub}>{t('myMeals.noMealsSub')}</Text>
        </View>
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(m) => m.id}
          ListHeaderComponent={
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t('myMeals.searchPlaceholder')}
              autoCorrect={false}
              clearButtonMode="while-editing"
            />
          }
          ListEmptyComponent={<Text style={styles.message}>{t('myMeals.noResults', { query: query.trim() })}</Text>}
          renderItem={({ item }) => (
            <MealCard
              meal={item}
              onOpen={() => navigation.navigate('MealLog', { mealId: item.id })}
              onDelete={() => confirmDelete(item)}
            />
          )}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={palette.brand[400]} />}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.black },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerSide: { width: 32, alignItems: 'flex-end' },
  title: { fontSize: 20, fontWeight: '700', color: palette.white },
  closeText: { color: palette.mono[88], fontSize: 18, fontWeight: '700' },
  loader: { marginTop: 60 },
  list: { padding: 16, paddingBottom: 40, gap: 4 },
  separator: { height: 12 },
  message: { color: palette.mono[66], fontSize: 14, textAlign: 'center', marginTop: 24, paddingHorizontal: 24 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyEmoji: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { color: palette.white, fontSize: 20, fontWeight: '700', marginBottom: 10 },
  emptySub: { color: palette.mono[66], fontSize: 14, textAlign: 'center', lineHeight: 20 },
});

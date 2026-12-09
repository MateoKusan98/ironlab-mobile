import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BookmarkSimple, CaretRight } from 'phosphor-react-native';
import { theme, palette } from '../../../theme';
import { RootStackParamList } from '../../../navigation/AppNavigator';

/** "Log new meal" and the way into the athlete's saved meals. */
export const MealActions: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return (
    <>
      <TouchableOpacity
          accessibilityRole="button"
          style={styles.logBtn}
          onPress={() => navigation.navigate('FoodScanOnboarding')}
      >
          <Text style={styles.logBtnText}>{t('nutrition.logNewMeal')} +</Text>
      </TouchableOpacity>

      <TouchableOpacity
        accessibilityRole="button"
        style={styles.libraryCard}
        onPress={() => navigation.navigate('MyMeals')}
      >
        <View style={styles.libraryIcon}>
          <BookmarkSimple size={22} weight="fill" color={palette.brand[400]} />
        </View>
        <View style={styles.libraryText}>
          <Text style={styles.libraryTitle}>{t('myMeals.title')}</Text>
          <Text style={styles.librarySub}>{t('myMeals.dashboardCard')}</Text>
        </View>
        <CaretRight size={18} color={palette.zinc[500]} />
      </TouchableOpacity>
    </>
  );
};

const styles = StyleSheet.create({
  logBtn: {
    backgroundColor: palette.brand[500],
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  logBtnText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: palette.black,
  },
  libraryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: theme.glass.fill,
    borderRadius: theme.card.radius,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
    padding: 16,
    marginBottom: 40,
  },
  libraryIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: theme.glass.fillStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  libraryText: { flex: 1, gap: 2 },
  libraryTitle: { color: palette.white, fontSize: 16, fontWeight: '700' },
  librarySub: { color: palette.zinc[500], fontSize: 12, lineHeight: 17 },
});

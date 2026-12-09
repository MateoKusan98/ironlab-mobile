import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { theme, palette } from '../../theme';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useCreateFoodLog } from '../../hooks/useNutrition';
import { TextInput, Button, Switch } from '../../components/ui';
import { KeyboardAwareScreen } from '../../components/ui/KeyboardAwareScreen';
import { appendFile } from '../../utils/upload';
import { localDateStr } from '../../utils/localDate';
import { MealType, ParseIngredientsResult } from '@shared';
import { MealTypePicker, mealTypeForHour, MEAL_TYPE_ORDER } from './MealTypePicker';
import { DraftIngredient, draftTotals, fromParsed, fromScan, toIngredientPayload } from './manual-log/draftIngredients';
import { IngredientList } from './manual-log/IngredientList';
import { IngredientSearchPanel } from './manual-log/IngredientSearchPanel';
import { PasteIngredientsModal } from './manual-log/PasteIngredientsModal';
import { MacroInputs, MacroTotalsFields } from './manual-log/MacroTotalsFields';
import { InlineIcon, IconText } from '../../components/ui/InlineIcon';
import { ForkKnife, X, ClipboardText } from 'phosphor-react-native';

const parseAmount = (text: string): number | null => {
  const n = Number(text.trim().replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(n) && n >= 0 ? n : null;
};

const initialMealType = (category: string | undefined): MealType =>
  MEAL_TYPE_ORDER.find((type) => type === category) ?? mealTypeForHour(new Date().getHours());

export const ManualFoodLogScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const prefill = useRoute<RouteProp<RootStackParamList, 'ManualFoodLog'>>().params?.prefill;
  const createFoodLog = useCreateFoodLog();

  const [mealName, setMealName] = useState(prefill?.mealName ?? '');
  const [mealType, setMealType] = useState<MealType>(() => initialMealType(prefill?.category));
  const [description, setDescription] = useState('');
  const [mealImage, setMealImage] = useState<string | null>(prefill?.imageUri ?? null);
  const [saveAsRecipe, setSaveAsRecipe] = useState(false);
  const [pasteVisible, setPasteVisible] = useState(false);
  // Seeded from an AI photo scan so the detected ingredients are listed, not dropped.
  const [ingredients, setIngredients] = useState<DraftIngredient[]>(() => (prefill?.ingredients ?? []).map(fromScan));
  const [macroInputs, setMacroInputs] = useState<MacroInputs>({
    calories: String(prefill?.calories ?? 0),
    protein: String(prefill?.protein ?? 0),
    carbs: String(prefill?.carbs ?? 0),
    fat: String(prefill?.fat ?? 0),
  });

  const derivedTotals = ingredients.length > 0 ? draftTotals(ingredients) : null;

  const handleParsed = (result: ParseIngredientsResult) => {
    setIngredients((prev) => [...prev, ...(result.ingredients ?? []).map(fromParsed)]);
    if (!mealName && result.mealName) setMealName(result.mealName);
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('manualFood.permissionDenied'), t('manualFood.cameraPermission'));
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) setMealImage(result.assets[0].uri);
  };

  const handleSubmit = async () => {
    if (!mealName.trim()) {
      Alert.alert(t('common.error'), t('manualFood.missingMealName'));
      return;
    }
    const totals = derivedTotals ?? {
      calories: parseAmount(macroInputs.calories),
      protein: parseAmount(macroInputs.protein),
      carbs: parseAmount(macroInputs.carbs),
      fat: parseAmount(macroInputs.fat),
    };
    if (Object.values(totals).some((v) => v === null)) {
      Alert.alert(t('common.error'), t('nutritionDashboard.invalidNumber'));
      return;
    }

    const formData = new FormData();
    formData.append('mealName', mealName.trim());
    formData.append('calories', String(Math.round(totals.calories!)));
    formData.append('protein', String(totals.protein));
    formData.append('carbs', String(totals.carbs));
    formData.append('fat', String(totals.fat));
    formData.append('mealType', mealType);
    formData.append('notes', description);
    formData.append('date', localDateStr());
    formData.append('saveAsRecipe', String(saveAsRecipe));
    if (saveAsRecipe && ingredients.length > 0) {
      formData.append('ingredients', JSON.stringify(toIngredientPayload(ingredients)));
    }
    if (mealImage) {
      const fileType = mealImage.split('.').pop();
      appendFile(formData, 'image', {
        uri: Platform.OS === 'ios' ? mealImage.replace('file://', '') : mealImage,
        name: `meal_${Date.now()}.${fileType}`,
        type: `image/${fileType}`,
      });
    }

    try {
      await createFoodLog.mutateAsync(formData);
      Alert.alert(t('common.success'), t('manualFood.mealLoggedSuccess'));
      navigation.navigate('ClientApp');
    } catch {
      Alert.alert(t('common.error'), t('manualFood.logError'));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerSide} />
        <Text style={styles.headerTitle}>{t('manualFood.headerTitle')}</Text>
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

      <KeyboardAwareScreen contentContainerStyle={styles.scrollContent}>
        {prefill?.mealName && (
          <View style={styles.aiBanner}>
            <Text style={styles.aiBannerText}>{t('manualFood.aiDetected', { name: prefill.mealName })}</Text>
          </View>
        )}

        <View style={styles.dishSection}>
          <TouchableOpacity
            onPress={pickImage}
            style={styles.dishCircle}
            accessibilityRole="button"
            accessibilityLabel={t('a11y.pickFromGallery', { defaultValue: 'Choose from gallery' })}
          >
            {mealImage ? <Image source={{ uri: mealImage }} style={styles.pickedImage} /> : <InlineIcon icon={ForkKnife} style={styles.dishIcon} />}
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{t('manualFood.general')}</Text>
          <TextInput
            label={t('nutrition.mealName')}
            value={mealName}
            onChangeText={setMealName}
            placeholder={t('manualFood.mealNamePlaceholder')}
            maxLength={255}
          />
          <Text style={styles.fieldLabel}>{t('nutrition.mealCategory')}</Text>
          <MealTypePicker value={mealType} onChange={setMealType} />
          <View style={styles.spacer} />
          <TextInput
            label={t('nutrition.mealDescription')}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            style={styles.description}
          />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>{t('manualFood.ingredients')}</Text>
            <TouchableOpacity accessibilityRole="button" style={styles.pasteBtn} onPress={() => setPasteVisible(true)}>
              <IconText icon={ClipboardText} style={styles.pasteBtnText}>{t('manualFood.pasteRecipe')}</IconText>
            </TouchableOpacity>
          </View>
          <IngredientList ingredients={ingredients} onRemove={(key) => setIngredients((prev) => prev.filter((i) => i.key !== key))} />
          <IngredientSearchPanel onAdd={(ing) => setIngredients((prev) => [...prev, ing])} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{t('manualFood.nutritionalTotals')}</Text>
          <MacroTotalsFields derived={derivedTotals} inputs={macroInputs} onChange={setMacroInputs} />
        </View>

        <View style={styles.toggleRow}>
          <View style={styles.toggleText}>
            <Text style={styles.toggleTitle}>{t('manualFood.saveAsRecipe')}</Text>
            <Text style={styles.toggleSub}>{t('manualFood.saveAsRecipeSub')}</Text>
          </View>
          <Switch checked={saveAsRecipe} onValueChange={setSaveAsRecipe} />
        </View>

        <Button
          label={t('manualFood.logMeal')}
          size="lg"
          variant="solid"
          isFullWidth
          style={styles.logBtn}
          isLoading={createFoodLog.isPending}
          onPress={handleSubmit}
        />
      </KeyboardAwareScreen>

      <PasteIngredientsModal visible={pasteVisible} onClose={() => setPasteVisible(false)} onParsed={handleParsed} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.black },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  headerSide: { width: 32, alignItems: 'flex-end' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: palette.white },
  closeText: { color: palette.mono[88], fontSize: 18, fontWeight: '700' },
  scrollContent: { padding: 24, paddingBottom: 100 },
  aiBanner: {
    backgroundColor: palette.brand[900] + '60',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: palette.brand[600] + '80',
  },
  aiBannerText: { color: palette.gray[300], fontSize: 13, lineHeight: 18 },
  dishSection: { alignItems: 'center', marginBottom: 32 },
  dishCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: theme.glass.fillStrong,
    borderWidth: 1,
    borderColor: theme.colors.cardElevated,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  pickedImage: { width: '100%', height: '100%' },
  dishIcon: { fontSize: 48 },
  section: { marginBottom: 32 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 8 },
  sectionLabel: { fontSize: 18, fontWeight: 'bold', color: palette.white, marginBottom: 16 },
  fieldLabel: { color: theme.colors.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: 8 },
  spacer: { height: 16 },
  description: { minHeight: 96 },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
    backgroundColor: theme.glass.fillStrong,
    padding: 20,
    borderRadius: 20,
  },
  toggleText: { flex: 1 },
  toggleTitle: { color: palette.white, fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  toggleSub: { color: palette.gray[500], fontSize: 12 },
  logBtn: { height: 64, borderRadius: 20, backgroundColor: palette.brand[500] },
  pasteBtn: {
    marginLeft: 'auto',
    marginBottom: 16,
    backgroundColor: theme.glass.fillStrong,
    borderWidth: 1,
    borderColor: palette.brand[500],
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  pasteBtnText: { color: palette.brand[400], fontSize: 12, fontWeight: '600' },
});

import { activityHintKey, previewMacros, toggleAllergy, NutritionTargets } from '../nutrition/nutritionOptions';

const serverTargets: NutritionTargets = {
  tdee: 2700, bmr: 1800, activityLevel: 'moderately_active',
  calories: 2500, protein: 180, carbs: 270, fat: 70,
};

describe('previewMacros', () => {
  it('shows the server targets verbatim while the calorie figure is still the server one', () => {
    expect(previewMacros(2500, serverTargets)).toEqual({ protein: 180, carbs: 270, fat: 70 });
  });

  it('holds server protein when the athlete fine-tunes calories — protein follows body weight, not kcal', () => {
    const p = previewMacros(2300, serverTargets);
    expect(p.protein).toBe(180);
    expect(p.protein * 4 + p.carbs * 4 + p.fat * 9).toBeCloseTo(2300, -1);
  });

  it('never previews negative carbs when protein + fat already exceed the calories', () => {
    expect(previewMacros(1000, { ...serverTargets, protein: 250 }).carbs).toBe(0);
  });

  it('estimates all three from calories alone before anything was computed', () => {
    expect(previewMacros(2000, null)).toEqual({ protein: 150, carbs: 224, fat: 56 });
  });
});

describe('toggleAllergy', () => {
  it('"None" replaces every real allergy', () => {
    expect(toggleAllergy(['Egg', 'Milk'], 'None')).toEqual(['None']);
  });

  it('a real allergy clears "None"', () => {
    expect(toggleAllergy(['None'], 'Egg')).toEqual(['Egg']);
  });

  it('tapping a selected allergy removes it', () => {
    expect(toggleAllergy(['Egg', 'Milk'], 'Egg')).toEqual(['Milk']);
  });
});

describe('activityHintKey', () => {
  it.each([
    [0, 'activitySedentary'], [2, 'activityLight'], [3, 'activityModerate'],
    [4, 'activityModerate'], [6, 'activityVery'], [7, 'activityExtra'],
  ])('%i training days → %s', (days, key) => {
    expect(activityHintKey(days)).toBe(`nutritionSetup.${key}`);
  });
});

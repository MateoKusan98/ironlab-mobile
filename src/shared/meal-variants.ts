/**
 * Meal variants — "this meal, but with potatoes instead of rice".
 *
 * MIRRORED FILE: ironlab-backend/src/shared/meal-variants.ts and
 * ironlab-mobile/src/shared/meal-variants.ts must stay byte-identical. The app
 * previews a variant's macros with the same function the server logs them with,
 * so the number on the button is the number in the diary.
 *
 * A saved meal is a list of components (the meat, the side, the salad). Each
 * component has one or more options, and each option carries its OWN portion and
 * macros: 150 g rice and 250 g potato are both stored as eaten. Nothing is ever
 * converted "to equal carbs" — a swap is a different plate, priced as that plate.
 */

export interface MealOption {
  id: string;
  name: string;
  /** Portion as eaten, e.g. 150 with unit "g". Null when the parser gave none. */
  quantity: number | null;
  unit: string | null;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface MealComponent {
  id: string;
  options: MealOption[];
  /** The option the meal was saved with; a plain one-tap log uses it. */
  defaultOptionId: string;
}

/** componentId → optionId. Components left out use their default. */
export type MealSelection = Record<string, string>;

export interface MealMacros {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface ResolvedMeal {
  totals: MealMacros;
  chosen: MealOption[];
  /** Components where the chosen option is not the default, for the log's name. */
  swaps: { from: MealOption; to: MealOption }[];
}

/** Limits that keep a saved meal a meal, not a pantry. */
export const MAX_MEAL_COMPONENTS = 20;
export const MAX_OPTIONS_PER_COMPONENT = 10;
/** The meal-name column is varchar(255). */
const MAX_MEAL_NAME_LENGTH = 255;

/**
 * Totals for a selection. Returns null when the selection names a component or
 * option the meal does not have — the caller must refuse rather than quietly log
 * the default, or the diary would say one plate while the athlete ate another.
 */
export function resolveMealSelection(components: MealComponent[], selection: MealSelection = {}): ResolvedMeal | null {
  const byId = new Map(components.map((c) => [c.id, c]));
  if (Object.keys(selection).some((componentId) => !byId.has(componentId))) return null;

  const chosen: MealOption[] = [];
  const swaps: ResolvedMeal['swaps'] = [];
  for (const component of components) {
    const fallback = component.options.find((o) => o.id === component.defaultOptionId);
    const pickedId = selection[component.id] ?? component.defaultOptionId;
    const picked = component.options.find((o) => o.id === pickedId);
    if (!picked || !fallback) return null;
    chosen.push(picked);
    if (picked.id !== fallback.id) swaps.push({ from: fallback, to: picked });
  }

  return { totals: totalMacros(chosen), chosen, swaps };
}

/**
 * Sum of parts, rounded the way the diary shows it: whole kcal, grams to one
 * decimal. The manual-log form totals its ingredient list with this too, which is
 * what lets the server check that a saved recipe adds up to the meal it logged.
 */
export function totalMacros(parts: MealMacros[]): MealMacros {
  const raw = parts.reduce<MealMacros>(
    (acc, o) => ({
      calories: acc.calories + o.calories,
      protein: acc.protein + o.protein,
      carbs: acc.carbs + o.carbs,
      fat: acc.fat + o.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
  return {
    calories: Math.round(raw.calories),
    protein: Math.round(raw.protein * 10) / 10,
    carbs: Math.round(raw.carbs * 10) / 10,
    fat: Math.round(raw.fat * 10) / 10,
  };
}

/** "Rice 150g", "Eggs 2 pieces", or just the name when there is no portion. */
export function optionLabel(option: MealOption): string {
  if (option.quantity == null) return option.name;
  const unit = option.unit ?? '';
  const compact = unit === 'g' || unit === 'ml' || unit === 'kg';
  return `${option.name} ${option.quantity}${compact ? unit : unit ? ` ${unit}` : ''}`;
}

/**
 * The diary name for a variant: the meal's own name, plus what was swapped —
 * "Drumsticks, rice & slaw (Rice → Potato)". Language-neutral on purpose: the
 * server writes it once and every locale reads it.
 */
export function variantMealName(mealName: string, swaps: ResolvedMeal['swaps']): string {
  if (swaps.length === 0) return mealName.slice(0, MAX_MEAL_NAME_LENGTH);
  const detail = swaps.map((s) => `${s.from.name} → ${s.to.name}`).join(', ');
  return `${mealName} (${detail})`.slice(0, MAX_MEAL_NAME_LENGTH);
}

/** One line of a parsed or hand-built ingredient list. */
export interface MealIngredientInput {
  name: string;
  quantity?: number | null;
  unit?: string | null;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

/**
 * A fresh component list from an ingredient list: one component per ingredient,
 * each with that ingredient as its only (default) option. `makeId` is injected so
 * the server can use crypto UUIDs and the app its own generator.
 */
export function componentsFromIngredients(
  ingredients: MealIngredientInput[],
  makeId: () => string,
): MealComponent[] {
  return ingredients.slice(0, MAX_MEAL_COMPONENTS).map((ing) => {
    const option: MealOption = {
      id: makeId(),
      name: ing.name.trim(),
      quantity: ing.quantity ?? null,
      unit: ing.unit ?? null,
      calories: ing.calories,
      protein: ing.protein,
      carbs: ing.carbs,
      fat: ing.fat,
    };
    return { id: makeId(), options: [option], defaultOptionId: option.id };
  });
}

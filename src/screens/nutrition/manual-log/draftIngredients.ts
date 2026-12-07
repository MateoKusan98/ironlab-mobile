/**
 * The manual-log form's ingredient list — ONE list, whatever the source (USDA
 * search, pasted recipe, AI photo scan).
 *
 * 2026-12-07: there used to be two lists, and adding a USDA ingredient re-summed
 * the totals from the USDA list alone — silently wiping the macros of everything
 * that had been pasted or scanned a moment earlier.
 */
import { IngredientSearchResult, MealIngredientInput, MealMacros, ParsedIngredient, totalMacros } from '@shared';

export interface DraftIngredient extends MealIngredientInput {
  key: string;
}

let nextKey = 0;
const newKey = () => `ing-${Date.now().toString(36)}-${nextKey++}`;

const round1 = (n: number) => Math.round(n * 10) / 10;

/** USDA values are per 100 g. */
export function fromUsda(result: IngredientSearchResult, grams: number): DraftIngredient {
  const factor = grams / 100;
  return {
    key: newKey(),
    name: result.description,
    quantity: grams,
    unit: 'g',
    calories: Math.round(result.calories * factor),
    protein: round1(result.protein * factor),
    carbs: round1(result.carbs * factor),
    fat: round1(result.fat * factor),
  };
}

export function fromParsed(line: ParsedIngredient): DraftIngredient {
  return {
    key: newKey(),
    name: line.name,
    quantity: Number.isFinite(line.quantity) ? line.quantity : null,
    unit: line.unit || null,
    calories: Math.round(line.calories),
    protein: round1(line.protein),
    carbs: round1(line.carbs),
    fat: round1(line.fat),
  };
}

/** A photo scan gives the portion as text ("150g", "1 cup"); split it when it starts with a number. */
export function fromScan(line: {
  name: string;
  amount?: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
}): DraftIngredient {
  const match = (line.amount ?? '').trim().match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);
  return {
    key: newKey(),
    name: line.name,
    quantity: match ? Number(match[1].replace(',', '.')) : null,
    unit: match ? match[2] || null : null,
    calories: Math.round(line.calories ?? 0),
    protein: round1(line.protein ?? 0),
    carbs: round1(line.carbs ?? 0),
    fat: round1(line.fat ?? 0),
  };
}

export const draftTotals = (list: DraftIngredient[]): MealMacros => totalMacros(list);

/** What the server's `ingredients` field expects — the list without the UI keys. */
export const toIngredientPayload = (list: DraftIngredient[]): MealIngredientInput[] =>
  list.map(({ key: _key, ...line }) => line);

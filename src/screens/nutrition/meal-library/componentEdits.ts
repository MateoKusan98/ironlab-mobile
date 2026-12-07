/**
 * Pure edits to a meal's component list. The screen applies one, sends the whole
 * list to the server, and the server re-validates it — so these only have to
 * produce a well-formed list, not guard it.
 */
import { MealComponent, MealOption, ParsedIngredient } from '@shared';

/** Unique within one meal, which is all a selection needs (same scheme as newClientSetId). */
export function newMealPartId(): string {
  return `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * One option from whatever the parser read out of "250g potato". If the athlete
 * typed more than one thing ("potato 250g and butter 10g") it is still ONE swap,
 * so the lines are summed into a single option named after all of them.
 */
export function optionFromParsed(lines: ParsedIngredient[]): MealOption | null {
  if (lines.length === 0) return null;
  const single = lines.length === 1 ? lines[0] : null;
  return {
    id: newMealPartId(),
    name: lines.map((l) => l.name.trim()).join(' + '),
    quantity: single && Number.isFinite(single.quantity) ? single.quantity : null,
    unit: single ? single.unit || null : null,
    calories: Math.round(lines.reduce((s, l) => s + l.calories, 0)),
    protein: round1(lines.reduce((s, l) => s + l.protein, 0)),
    carbs: round1(lines.reduce((s, l) => s + l.carbs, 0)),
    fat: round1(lines.reduce((s, l) => s + l.fat, 0)),
  };
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function addOption(components: MealComponent[], componentId: string, option: MealOption): MealComponent[] {
  return components.map((c) => (c.id === componentId ? { ...c, options: [...c.options, option] } : c));
}

/** The saved (default) option can never be removed — it is what "this meal" means. */
export function removeOption(components: MealComponent[], componentId: string, optionId: string): MealComponent[] {
  return components.map((c) =>
    c.id === componentId && c.defaultOptionId !== optionId
      ? { ...c, options: c.options.filter((o) => o.id !== optionId) }
      : c,
  );
}

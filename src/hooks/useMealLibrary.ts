import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { nutritionService } from '../services/nutrition.service';
import { MealComponent, MyMeal, QuickLogMealInput } from '@shared';
import { useBadgeCelebration } from '../contexts/BadgeCelebrationContext';
import { invalidateDayData } from './useNutrition';

const MY_MEALS_KEY = ['myMeals'];

export const useMyMeals = () =>
  useQuery({ queryKey: MY_MEALS_KEY, queryFn: () => nutritionService.getMyMeals() });

/** A saved meal by id, from the library cache. */
export const useMyMeal = (mealId: string): { meal: MyMeal | undefined; isLoading: boolean } => {
  const { data, isLoading } = useMyMeals();
  return { meal: data?.find((m) => m.id === mealId), isLoading };
};

export const useLogMyMeal = () => {
  const queryClient = useQueryClient();
  const { refresh: refreshBadges } = useBadgeCelebration();
  return useMutation({
    mutationFn: ({ mealId, input }: { mealId: string; input: QuickLogMealInput }) =>
      nutritionService.quickLogMeal(mealId, input),
    onSuccess: () => {
      invalidateDayData(queryClient);
      void refreshBadges();
    },
  });
};

/** Writes the server's answer straight into the cache — it carries the recomputed totals. */
export const useSaveMealComponents = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ mealId, components }: { mealId: string; components: MealComponent[] }) =>
      nutritionService.saveMealComponents(mealId, components),
    onSuccess: (saved) => {
      queryClient.setQueryData<MyMeal[]>(MY_MEALS_KEY, (prev) => prev?.map((m) => (m.id === saved.id ? saved : m)));
    },
  });
};

export const useDeleteMyMeal = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (mealId: string) => nutritionService.deleteMyMeal(mealId),
    onSuccess: (_, mealId) => {
      queryClient.setQueryData<MyMeal[]>(MY_MEALS_KEY, (prev) => prev?.filter((m) => m.id !== mealId));
    },
  });
};

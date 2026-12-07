import { useQuery, useMutation, useQueryClient, QueryClient } from '@tanstack/react-query';
import { nutritionService } from '../services/nutrition.service';
import { UpdateFoodLogInput } from '@shared';
import { useBadgeCelebration } from '../contexts/BadgeCelebrationContext';

export const useFoodLogs = (date?: string) => {
  return useQuery({
    queryKey: ['foodLogs', date],
    queryFn: () => nutritionService.getMyFoodLogs(date),
  });
};

export const useIngredientSearch = (query: string, page: number = 1) => {
  return useQuery({
    queryKey: ['ingredientSearch', query, page],
    queryFn: () => nutritionService.searchIngredients(query, page),
    enabled: !!query && query.length >= 3,
    staleTime: 5 * 60 * 1000,
  });
};

export const useNutritionSummary = (period?: string) => {
    return useQuery({
        queryKey: ['nutritionSummary', period],
        queryFn: () => nutritionService.getSummary(period),
    });
};

/** `month` is YYYY-MM — the month the calendar is showing. */
export const useNutritionCalendar = (month: string) => {
    return useQuery({
        queryKey: ['nutritionCalendar', month],
        queryFn: () => nutritionService.getCalendar(month),
    });
};

/** The weight-trend adjustments the server has made to the calorie target (written on weigh-in). */
export const useCalorieAdaptation = () => {
    return useQuery({
        queryKey: ['calorieAdaptation'],
        queryFn: () => nutritionService.getCalorieAdaptation(),
    });
};

export const useClientFoodLogs = (clientId: string, date?: string) => {
  return useQuery({
    queryKey: ['foodLogs', clientId, date],
    queryFn: () => nutritionService.getClientFoodLogs(clientId, date),
    enabled: !!clientId,
  });
};

export const useCreateFoodLog = () => {
  const queryClient = useQueryClient();
  const { refresh: refreshBadges } = useBadgeCelebration();

  return useMutation({
    mutationFn: (formData: FormData) => nutritionService.createFoodLog(formData),
    onSuccess: () => {
      invalidateDayData(queryClient);
      // Logging a meal can unlock nutrition badges (first meal, streaks, etc.).
      void refreshBadges();
    },
  });
};

/** Everything on the dashboard derived from the food log. */
export const invalidateDayData = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: ['foodLogs'] });
  queryClient.invalidateQueries({ queryKey: ['nutritionSummary'] });
  queryClient.invalidateQueries({ queryKey: ['nutritionCalendar'] });
};

export const useUpdateFoodLog = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, changes }: { id: string; changes: UpdateFoodLogInput }) =>
      nutritionService.updateFoodLog(id, changes),
    onSuccess: () => invalidateDayData(queryClient),
  });
};

export const useDeleteFoodLog = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => nutritionService.deleteFoodLog(id),
    onSuccess: () => invalidateDayData(queryClient),
  });
};

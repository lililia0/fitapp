import { apiClient } from './client';

export interface Product {
  id: string;
  name: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  fatPer100g: number;
  carbsPer100g: number;
  category?: string;
}

export interface MealItem {
  productId: string;
  productName: string;
  grams: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export interface MealLog {
  id: string;
  date: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  totalCalories: number;
  totalProtein: number;
  totalFat: number;
  totalCarbs: number;
  items: MealItem[];
}

export interface DailySummary {
  date: string;
  totalCalories: number;
  totalProtein: number;
  totalFat: number;
  totalCarbs: number;
}

export const nutritionApi = {
  getProducts: (search?: string) =>
    apiClient.get<Product[]>('/nutrition/products', { params: search ? { search } : {} }),

  getMealLogs: (date?: string) =>
    apiClient.get<MealLog[]>('/nutrition/meal-logs', { params: date ? { date } : {} }),

  addMealLog: (dto: {
    productId: string;
    productName: string;
    grams: number;
    mealType: string;
    date: string;
    caloriesPer100g: number;
    proteinPer100g: number;
    fatPer100g: number;
    carbsPer100g: number;
  }) => apiClient.post<MealLog>('/nutrition/meal-logs', dto),

  removeMealItem: (logId: string, itemIndex: number) =>
    apiClient.delete(`/nutrition/meal-logs/${logId}/items/${itemIndex}`),

  getDailySummary: (date: string) =>
    apiClient.get<DailySummary>('/nutrition/meal-logs/summary', { params: { date } }),

  getDailyNorm: (params: { weight: number; height: number; age: number; gender: string; activityLevel: string; goal: string }) =>
    apiClient.get('/nutrition/calculator/daily-norm', { params }),
};

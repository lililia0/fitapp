import { apiClient } from './client';

export interface UserProfile {
  id: number;
  weight: number;
  height: number;
  age: number;
  gender: 'male' | 'female';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  goal: 'lose_weight' | 'maintain' | 'gain_muscle';
}

export const userApi = {
  getProfile: () =>
    apiClient.get<UserProfile>('/users/profile'),

  updateProfile: (dto: Partial<UserProfile>) =>
    apiClient.put<UserProfile>('/users/profile', dto),
};

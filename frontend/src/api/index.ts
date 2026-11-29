import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({ baseURL: BASE });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  async (err) => {
    if (err.response?.status === 401 && !err.config._retry) {
      err.config._retry = true;
      const refresh = localStorage.getItem('refreshToken');
      if (refresh) {
        const { data } = await api.post('/auth/refresh', { refreshToken: refresh });
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        err.config.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(err.config);
      }
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
};

export const profileApi = {
  get: () => api.get('/users/profile'),
  update: (data: any) => api.put('/users/profile', data),
};

export const nutritionApi = {
  getProducts: (search?: string) => api.get('/nutrition/products', { params: { search } }),
  addMealItem: (data: any) => api.post('/nutrition/meal-logs', data),
  removeMealItem: (logId: string, itemIndex: number) => api.delete(`/nutrition/meal-logs/${logId}/items/${itemIndex}`),
  getDailySummary: (date: string) => api.get('/nutrition/meal-logs/summary', { params: { date } }),
  getLogs: (date: string) => api.get('/nutrition/meal-logs', { params: { date } }),
  calculateNorm: (params: any) => api.get('/nutrition/calculator/daily-norm', { params }),
};

export const workoutApi = {
  getExercises: (muscleGroup?: string) => api.get('/workout/exercises', { params: { muscleGroup } }),
  getPrograms: () => api.get('/workout/programs'),
  createProgram: (data: any) => api.post('/workout/programs', data),
  updateProgram: (id: string, data: any) => api.put(`/workout/programs/${id}`, data),
  getSessions: () => api.get('/workout/sessions'),
  createSession: (data: any) => api.post('/workout/sessions', data),
  completeSession: (id: string, data: any) => api.put(`/workout/sessions/${id}/complete`, data),
};

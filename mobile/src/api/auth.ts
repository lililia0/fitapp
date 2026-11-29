import { apiClient } from './client';

export interface RegisterDto {
  email: string;
  password: string;
  name: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: { id: number; email: string; name: string };
}

export const authApi = {
  register: (dto: RegisterDto) =>
    apiClient.post<AuthResponse>('/auth/register', dto),

  login: (dto: LoginDto) =>
    apiClient.post<AuthResponse>('/auth/login', dto),

  logout: (refreshToken: string) =>
    apiClient.post('/auth/logout', { refreshToken }),
};

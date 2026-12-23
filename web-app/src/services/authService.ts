import { apiClient } from './apiClient';
import type { LoginRequest, LoginResponse, UserProfile } from '../types';

export const authService = {
  async login(payload: LoginRequest): Promise<LoginResponse> {
    const { data } = await apiClient.post<LoginResponse>('/api/token/', payload);
    return data;
  },

  async refresh(refresh: string): Promise<{ access: string }> {
    const { data } = await apiClient.post<{ access: string }>('/api/token/refresh/', { refresh });
    return data;
  },

  async getMyProfile(): Promise<UserProfile> {
    const { data } = await apiClient.get<UserProfile>('/api/users/profile/');
    return data;
  },

  async updateMyProfile(formData: FormData): Promise<{ message: string }> {
    const { data } = await apiClient.put<{ message: string }>('/api/users/profile/', formData);
    return data;
  },
};

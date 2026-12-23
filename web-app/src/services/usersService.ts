import { apiClient } from './apiClient';
import type {
  HREmployeeDetail,
  ManagerEmployeeDetail,
  RoleDashboardResponse,
  UserListItem,
  UserProfile,
} from '../types';

export const usersService = {
  async getDashboard(): Promise<RoleDashboardResponse> {
    const { data } = await apiClient.get<RoleDashboardResponse>('/api/users/dashboard/');
    return data;
  },

  // Admin
  async getAdminUsers(role?: string): Promise<UserListItem[]> {
    const { data } = await apiClient.get<UserListItem[]>('/api/users/admin/users/', {
      params: role ? { role } : undefined,
    });
    return data;
  },

  async createUser(formData: FormData): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>('/api/users/admin/create/', formData);
    return data;
  },

  async updateUser(userId: number, formData: FormData): Promise<{ message: string }> {
    const { data } = await apiClient.put<{ message: string }>(
      `/api/users/admin/users/${userId}/update/`,
      formData
    );
    return data;
  },

  async deleteUser(userId: number): Promise<{ message: string }> {
    const { data } = await apiClient.delete<{ message: string }>(
      `/api/users/admin/users/${userId}/delete/`
    );
    return data;
  },

  // HR
  async getHREmployees(): Promise<UserListItem[]> {
    const { data } = await apiClient.get<UserListItem[]>('/api/users/hr/employees/');
    return data;
  },

  async getHREmployeeDetail(id: number): Promise<HREmployeeDetail> {
    const { data } = await apiClient.get<HREmployeeDetail>(`/api/users/hr/employees/${id}/`);
    return data;
  },

  // Director
  async getDirectorUsers(): Promise<UserListItem[]> {
    const { data } = await apiClient.get<UserListItem[]>('/api/users/director/users/');
    return data;
  },

  // Manager
  async getManagerProfile(): Promise<UserProfile> {
    const { data } = await apiClient.get<UserProfile>('/api/users/manager/profile/');
    return data;
  },

  async updateManagerProfile(formData: FormData): Promise<{ message: string }> {
    const { data } = await apiClient.put<{ message: string }>(
      '/api/users/manager/profile/update/',
      formData
    );
    return data;
  },

  async getManagerEmployeeDetail(id: number): Promise<ManagerEmployeeDetail> {
    const { data } = await apiClient.get<ManagerEmployeeDetail>(
      `/api/users/manager/employees/${id}/`
    );
    return data;
  },
};

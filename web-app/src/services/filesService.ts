import { apiClient } from './apiClient';
import type { EmployeeFile } from '../types';

export const filesService = {
  async uploadFile(file: File): Promise<EmployeeFile> {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await apiClient.post<EmployeeFile>('/api/employee-files/upload/', formData);
    return data;
  },

  async getMyFiles(): Promise<EmployeeFile[]> {
    const { data } = await apiClient.get<EmployeeFile[]>('/api/employee-files/my-files/');
    return data;
  },

  async deleteFile(id: number): Promise<{ message: string }> {
    const { data } = await apiClient.delete<{ message: string }>(
      `/api/employee-files/delete/${id}/`
    );
    return data;
  },
};

import { apiClient } from './apiClient';
import type { DirectorRequestsDashboard, ManagerRequestType } from '../types';

export const requestsService = {
  async createManagerRequest(payload: {
    title: string;
    subject: string;
    request_type: ManagerRequestType;
    count?: number | null;
    project: number;
  }): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>(
      '/api/requests/manager/request/',
      payload
    );
    return data;
  },

  async getDirectorRequestsDashboard(): Promise<DirectorRequestsDashboard> {
    const { data } = await apiClient.get<DirectorRequestsDashboard>(
      '/api/requests/director/dashboard/'
    );
    return data;
  },

  async directorActionRequest(
    requestId: number,
    action: 'APPROVED' | 'REJECTED',
    comment?: string
  ): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>(
      `/api/requests/director/request/${requestId}/`,
      { action, comment: comment || '' }
    );
    return data;
  },
};

import { apiClient } from './apiClient';
import type { NotificationItem, UserRole } from '../types';

export const notificationsService = {
  async getMyNotifications(): Promise<NotificationItem[]> {
    const { data } = await apiClient.get<NotificationItem[]>('/api/notifications/my/');
    return data;
  },

  async getUnreadCount(): Promise<{ unread_count: number }> {
    const { data } = await apiClient.get<{ unread_count: number }>('/api/notifications/count/');
    return data;
  },

  async markRead(notificationId: number): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>(
      `/api/notifications/read/${notificationId}/`
    );
    return data;
  },

  async markAllRead(): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>(
      '/api/notifications/mark-all-read/'
    );
    return data;
  },

  async sendNotification(payload: {
    title: string;
    message: string;
    receiver?: number;
    target_role?: Extract<UserRole, 'MANAGER' | 'HR' | 'EMPLOYEE'>;
  }): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>(
      '/api/notifications/create/',
      payload
    );
    return data;
  },
};

import { apiClient } from './apiClient';
import type { DailyTask, Reminder, TaskStatus } from '../types';

export const tasksService = {
  async getTodayTasks(): Promise<DailyTask[]> {
    const { data } = await apiClient.get<DailyTask[]>('/api/tasks/today/');
    return data;
  },

  async createTodayTask(payload: {
    task_name: string;
    status?: TaskStatus;
    description?: string;
    hours?: number;
  }): Promise<DailyTask> {
    const { data } = await apiClient.post<DailyTask>('/api/tasks/today/create/', payload);
    return data;
  },

  async updateTodayTask(payload: {
    task_name?: string;
    status?: TaskStatus;
    description?: string;
    hours?: number;
  }): Promise<{ message: string; data: DailyTask }> {
    const { data } = await apiClient.put<{ message: string; data: DailyTask }>(
      '/api/tasks/today/update/',
      payload
    );
    return data;
  },

  async getManagerDashboard(): Promise<{ total_employees: number; today_pending_tasks: number }> {
    const { data } = await apiClient.get<{
      total_employees: number;
      today_pending_tasks: number;
    }>('/api/tasks/manager/dashboard/');
    return data;
  },

  async getManagerTodayTasks(): Promise<DailyTask[]> {
    const { data } = await apiClient.get<DailyTask[]>('/api/tasks/manager/today/');
    return data;
  },

  async managerUpdateTaskStatus(taskId: number, status: TaskStatus): Promise<unknown> {
    const { data } = await apiClient.put(`/api/tasks/manager/task/${taskId}/update/`, { status });
    return data;
  },

  async getReminders(): Promise<Reminder[]> {
    const { data } = await apiClient.get<Reminder[]>('/api/tasks/reminders/');
    return data;
  },

  async createReminder(payload: {
    title: string;
    description?: string;
    reminder_time: string;
    participants?: string;
  }): Promise<{ message: string; data: Reminder }> {
    const { data } = await apiClient.post<{ message: string; data: Reminder }>(
      '/api/tasks/reminders/create/',
      payload
    );
    return data;
  },
};

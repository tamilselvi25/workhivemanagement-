import { apiClient } from './apiClient';
import type { LeaveDashboard, LeaveRequest, LeaveType } from '../types';

export const leavesService = {
  async createLeave(payload: {
    leave_type: LeaveType;
    reason: string;
    from_date: string;
    to_date: string;
  }): Promise<{ message: string; leave_id: number }> {
    const { data } = await apiClient.post<{ message: string; leave_id: number }>(
      '/api/leaves/create/',
      payload
    );
    return data;
  },

  async getLeaves(status?: string): Promise<LeaveRequest[]> {
    const { data } = await apiClient.get<LeaveRequest[]>('/api/leaves/', {
      params: status ? { status } : undefined,
    });
    return data;
  },

  async getLeaveDashboard(): Promise<LeaveDashboard> {
    const { data } = await apiClient.get<LeaveDashboard>('/api/leaves/dashboard/');
    return data;
  },

  async actionLeave(
    leaveId: number,
    action: 'approve' | 'reject'
  ): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>(
      `/api/leaves/${leaveId}/action/`,
      { action }
    );
    return data;
  },
};

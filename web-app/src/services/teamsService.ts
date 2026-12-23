import { apiClient } from './apiClient';
import type { TeamDetail, TeamItem } from '../types';

export interface CreateTeamPayload {
  team_name: string;
  team_code: string;
  managers?: number[];
  members: number[];
}

export const teamsService = {
  async createTeam(payload: CreateTeamPayload): Promise<{ message: string; team_id: number }> {
    const { data } = await apiClient.post<{ message: string; team_id: number }>(
      '/api/teams/create/',
      payload
    );
    return data;
  },

  async getManagerTeams(): Promise<TeamItem[]> {
    const { data } = await apiClient.get<TeamItem[]>('/api/teams/manager/teams/');
    return data;
  },

  async getManagerTeamDetail(id: number): Promise<TeamDetail> {
    const { data } = await apiClient.get<TeamDetail>(`/api/teams/manager/teams/${id}/`);
    return data;
  },

  async getDirectorTeams(): Promise<TeamItem[]> {
    const { data } = await apiClient.get<TeamItem[]>('/api/teams/director/teams/');
    return data;
  },

  async getDirectorTeamDetail(id: number): Promise<TeamDetail> {
    const { data } = await apiClient.get<TeamDetail>(`/api/teams/director/teams/${id}/`);
    return data;
  },
};

import { apiClient } from './apiClient';
import type { ProjectItem, TeamItem } from '../types';

export const projectsService = {
  async createProject(formData: FormData): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>('/api/projects/create/', formData);
    return data;
  },

  async assignTeam(projectId: number, teamId: number): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>(
      `/api/projects/${projectId}/assign-team/`,
      { team_id: teamId }
    );
    return data;
  },

  async getManagerTeamsWithProjects(): Promise<TeamItem[]> {
    const { data } = await apiClient.get<TeamItem[]>('/api/projects/manager/teams/');
    return data;
  },

  async getManagerProjects(status?: string): Promise<ProjectItem[]> {
    const { data } = await apiClient.get<ProjectItem[]>('/api/projects/manager/projects/', {
      params: status ? { status } : undefined,
    });
    return data;
  },

  async getDirectorProjects(): Promise<ProjectItem[]> {
    const { data } = await apiClient.get<ProjectItem[]>('/api/projects/director/projects/');
    return data;
  },

  async getEmployeeProjects(): Promise<ProjectItem[]> {
    const { data } = await apiClient.get<ProjectItem[]>('/api/projects/employee/projects/');
    return data;
  },

  async updateProjectStatus(
    projectId: number,
    status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED'
  ): Promise<{ message: string }> {
    const { data } = await apiClient.patch<{ message: string }>(
      `/api/projects/${projectId}/status/`,
      { status }
    );
    return data;
  },
};

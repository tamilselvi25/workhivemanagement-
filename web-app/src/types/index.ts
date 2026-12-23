export type UserRole = 'ADMIN' | 'HR' | 'DIRECTOR' | 'MANAGER' | 'EMPLOYEE';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user_id: number;
  full_name: string;
  role: UserRole;
  email: string;
}

export interface AuthUser {
  user_id: number;
  full_name: string;
  role: UserRole;
  email: string;
  profile_photo?: string | null;
  designation?: string | null;
}

export interface UserProfile {
  id?: number;
  profile_photo?: string | null;
  full_name: string;
  role: UserRole;
  designation?: string | null;
  tag_code?: string | null;
  date_of_birth?: string | null;
  phone_number?: string | null;
  email: string;
}

export interface UserListItem {
  id: number;
  profile_photo?: string | null;
  full_name: string;
  email: string;
  role: UserRole;
  tag_code?: string | null;
  phone_number?: string | null;
}

export interface HREmployeeDetail {
  id: number;
  profile_photo?: string | null;
  resume?: string | null;
  full_name: string;
  designation?: string | null;
  date_of_birth?: string | null;
  tag_code?: string | null;
  phone_number?: string | null;
  email: string;
  projects: ProjectItem[];
}

export interface ManagerEmployeeDetail {
  id: number;
  full_name: string;
  email: string;
  phone_number?: string | null;
  designation?: string | null;
  role: UserRole;
  profile_photo?: string | null;
  tag_code?: string | null;
  date_of_birth?: string | null;
}

export type ProjectStatus = 'ACTIVE' | 'COMPLETED' | 'ON_HOLD' | 'AT_RISK';

export interface ProjectItem {
  id: number;
  title?: string;
  name?: string;
  status: ProjectStatus | string;
  progress: number;
  deadline?: string | null;
  managed_by?: string | null;
  team_name?: string | null;
  team_size?: number | null;
}

export interface TeamMember {
  id: number;
  full_name: string;
  email: string;
  designation?: string | null;
  role: UserRole;
  profile_photo?: string | null;
}

export interface TeamItem {
  id: number;
  team_name: string;
  team_code: string;
  created_by?: string;
  managers?: string[];
  members_count?: number;
  created_at?: string;
  team_size?: number;
  project_name?: string | null;
  project_progress?: number;
  project_status?: string | null;
}

export interface TeamDetail {
  id: number;
  team_name: string;
  team_code: string;
  members: TeamMember[];
}

export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';

export interface DailyTask {
  id: number;
  task_name: string;
  status: TaskStatus;
  description: string;
  hours: string | number;
}

export interface ManagerTaskReview {
  id: number;
  task_name: string;
  employee_name: string;
  status: TaskStatus;
  date: string;
  hours: string | number;
}

export interface Reminder {
  id: number;
  title: string;
  description?: string | null;
  reminder_time: string;
  participants?: string | null;
  created_at: string;
}

export type LeaveType = 'CASUAL' | 'SICK' | 'PAID';
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface LeaveRequest {
  id: number;
  employee: number;
  employee_name: string;
  employee_photo?: string | null;
  leave_type: LeaveType;
  reason: string;
  from_date: string;
  to_date: string;
  status: LeaveStatus;
  created_at: string;
}

export interface LeaveDashboard {
  pending: number;
  approved: number;
  this_month: number;
}

export type ManagerRequestType = 'BUDGET' | 'TIME' | 'MEMBER';
export type ManagerRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface ManagerRequestItem {
  id: number;
  title: string;
  subject: string;
  request_type: ManagerRequestType;
  project_title: string;
  requested_by: string;
  manager_id: number;
  count?: number | null;
  status: ManagerRequestStatus;
  is_urgent: boolean;
  created_at: string;
}

export interface DirectorRequestsDashboard {
  active_projects: number;
  pending_approvals: number;
  approval_requests: ManagerRequestItem[];
}

export interface NotificationItem {
  id: number;
  sender: number;
  receiver?: number | null;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface EmployeeFile {
  id: number;
  file: string;
  file_name: string;
  uploaded_at: string;
}

export interface ChatbotResponse {
  query: string;
  response: string;
}

export interface RoleDashboardResponse {
  role: UserRole;
  message: string;
  // Admin
  can_create_users?: boolean;
  can_view_all_users?: boolean;
  // HR
  can_manage_employees?: boolean;
  // Director
  total_projects?: number;
  total_employees?: number;
  total_managers?: number;
  can_view_reports?: boolean;
  // Manager
  stats?: {
    active_projects?: number;
    pending_tasks?: number;
    completed_today?: number;
    hours_logged?: string;
  };
  tasks_to_review?: ManagerTaskReview[];
  // Employee
  report_status?: string;
  today_schedule?: Reminder[];
  urgent_banner?: {
    text: string;
    visible: boolean;
  };
}

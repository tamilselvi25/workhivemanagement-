import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './store/AuthContext';
import { ToastProvider } from './store/ToastContext';
import { DashboardLayout } from './layouts/DashboardLayout';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { Skeleton } from './components/ui';

const LandingPage = lazy(() =>
  import('./pages/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);

// Shared
const NotificationsPage = lazy(() =>
  import('./pages/shared/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const ProfilePage = lazy(() =>
  import('./pages/shared/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const AssistantPage = lazy(() =>
  import('./pages/shared/AssistantPage').then((m) => ({ default: m.AssistantPage }))
);
const SendNotificationPage = lazy(() =>
  import('./pages/shared/SendNotificationPage').then((m) => ({ default: m.SendNotificationPage }))
);

// Admin
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminCreateUserPage = lazy(() =>
  import('./pages/admin/AdminCreateUserPage').then((m) => ({ default: m.AdminCreateUserPage }))
);

// HR
const HrDashboardPage = lazy(() =>
  import('./pages/hr/HrDashboardPage').then((m) => ({ default: m.HrDashboardPage }))
);
const HrEmployeesPage = lazy(() =>
  import('./pages/hr/HrEmployeesPage').then((m) => ({ default: m.HrEmployeesPage }))
);
const HrEmployeeDetailPage = lazy(() =>
  import('./pages/hr/HrEmployeeDetailPage').then((m) => ({ default: m.HrEmployeeDetailPage }))
);
const HrLeavesPage = lazy(() =>
  import('./pages/hr/HrLeavesPage').then((m) => ({ default: m.HrLeavesPage }))
);

// Director
const DirectorDashboardPage = lazy(() =>
  import('./pages/director/DirectorDashboardPage').then((m) => ({
    default: m.DirectorDashboardPage,
  }))
);
const DirectorProjectsPage = lazy(() =>
  import('./pages/director/DirectorProjectsPage').then((m) => ({
    default: m.DirectorProjectsPage,
  }))
);
const DirectorTeamsPage = lazy(() =>
  import('./pages/director/DirectorTeamsPage').then((m) => ({ default: m.DirectorTeamsPage }))
);
const DirectorUsersPage = lazy(() =>
  import('./pages/director/DirectorUsersPage').then((m) => ({ default: m.DirectorUsersPage }))
);
const DirectorReportsPage = lazy(() =>
  import('./pages/director/DirectorReportsPage').then((m) => ({ default: m.DirectorReportsPage }))
);

// Manager
const ManagerDashboardPage = lazy(() =>
  import('./pages/manager/ManagerDashboardPage').then((m) => ({ default: m.ManagerDashboardPage }))
);
const ManagerProjectsPage = lazy(() =>
  import('./pages/manager/ManagerProjectsPage').then((m) => ({ default: m.ManagerProjectsPage }))
);
const ManagerCreateProjectPage = lazy(() =>
  import('./pages/manager/ManagerCreateProjectPage').then((m) => ({
    default: m.ManagerCreateProjectPage,
  }))
);
const ManagerTeamsPage = lazy(() =>
  import('./pages/manager/ManagerTeamsPage').then((m) => ({ default: m.ManagerTeamsPage }))
);
const ManagerCreateTeamPage = lazy(() =>
  import('./pages/manager/ManagerCreateTeamPage').then((m) => ({
    default: m.ManagerCreateTeamPage,
  }))
);
const ManagerTasksPage = lazy(() =>
  import('./pages/manager/ManagerTasksPage').then((m) => ({ default: m.ManagerTasksPage }))
);
const ManagerSendRequestPage = lazy(() =>
  import('./pages/manager/ManagerSendRequestPage').then((m) => ({
    default: m.ManagerSendRequestPage,
  }))
);
const ManagerReportsPage = lazy(() =>
  import('./pages/manager/ManagerReportsPage').then((m) => ({ default: m.ManagerReportsPage }))
);

// Employee
const EmployeeDashboardPage = lazy(() =>
  import('./pages/employee/EmployeeDashboardPage').then((m) => ({
    default: m.EmployeeDashboardPage,
  }))
);
const EmployeeTasksPage = lazy(() =>
  import('./pages/employee/EmployeeTasksPage').then((m) => ({ default: m.EmployeeTasksPage }))
);
const EmployeeProjectsPage = lazy(() =>
  import('./pages/employee/EmployeeProjectsPage').then((m) => ({
    default: m.EmployeeProjectsPage,
  }))
);
const EmployeeSchedulePage = lazy(() =>
  import('./pages/employee/EmployeeSchedulePage').then((m) => ({
    default: m.EmployeeSchedulePage,
  }))
);
const EmployeeLeavesPage = lazy(() =>
  import('./pages/employee/EmployeeLeavesPage').then((m) => ({ default: m.EmployeeLeavesPage }))
);
const EmployeeFilesPage = lazy(() =>
  import('./pages/employee/EmployeeFilesPage').then((m) => ({ default: m.EmployeeFilesPage }))
);

function PageLoader() {
  return (
    <div className="p-6 space-y-4">
      <Skeleton className="h-8 w-52" />
      <Skeleton className="h-44 w-full" />
    </div>
  );
}

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />

              {/* Authenticated Shell */}
              <Route
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                {/* Shared Routes */}
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/assistant" element={<AssistantPage />} />

                {/* Admin Routes */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/users/new"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminCreateUserPage />
                    </ProtectedRoute>
                  }
                />

                {/* HR Routes */}
                <Route
                  path="/hr"
                  element={
                    <ProtectedRoute allowedRoles={['HR']}>
                      <HrDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/hr/employees"
                  element={
                    <ProtectedRoute allowedRoles={['HR']}>
                      <HrEmployeesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/hr/employees/:id"
                  element={
                    <ProtectedRoute allowedRoles={['HR']}>
                      <HrEmployeeDetailPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/hr/leaves"
                  element={
                    <ProtectedRoute allowedRoles={['HR']}>
                      <HrLeavesPage />
                    </ProtectedRoute>
                  }
                />

                {/* Director Routes */}
                <Route
                  path="/director"
                  element={
                    <ProtectedRoute allowedRoles={['DIRECTOR']}>
                      <DirectorDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/director/projects"
                  element={
                    <ProtectedRoute allowedRoles={['DIRECTOR']}>
                      <DirectorProjectsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/director/teams"
                  element={
                    <ProtectedRoute allowedRoles={['DIRECTOR']}>
                      <DirectorTeamsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/director/users"
                  element={
                    <ProtectedRoute allowedRoles={['DIRECTOR']}>
                      <DirectorUsersPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/director/reports"
                  element={
                    <ProtectedRoute allowedRoles={['DIRECTOR']}>
                      <DirectorReportsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/director/notifications/send"
                  element={
                    <ProtectedRoute allowedRoles={['DIRECTOR']}>
                      <SendNotificationPage />
                    </ProtectedRoute>
                  }
                />

                {/* Manager Routes */}
                <Route
                  path="/manager"
                  element={
                    <ProtectedRoute allowedRoles={['MANAGER']}>
                      <ManagerDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/manager/projects"
                  element={
                    <ProtectedRoute allowedRoles={['MANAGER']}>
                      <ManagerProjectsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/manager/projects/new"
                  element={
                    <ProtectedRoute allowedRoles={['MANAGER']}>
                      <ManagerCreateProjectPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/manager/teams"
                  element={
                    <ProtectedRoute allowedRoles={['MANAGER']}>
                      <ManagerTeamsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/manager/teams/new"
                  element={
                    <ProtectedRoute allowedRoles={['MANAGER']}>
                      <ManagerCreateTeamPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/manager/tasks"
                  element={
                    <ProtectedRoute allowedRoles={['MANAGER']}>
                      <ManagerTasksPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/manager/leaves"
                  element={
                    <ProtectedRoute allowedRoles={['MANAGER']}>
                      <HrLeavesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/manager/requests/new"
                  element={
                    <ProtectedRoute allowedRoles={['MANAGER']}>
                      <ManagerSendRequestPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/manager/notifications/send"
                  element={
                    <ProtectedRoute allowedRoles={['MANAGER']}>
                      <SendNotificationPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/manager/reports"
                  element={
                    <ProtectedRoute allowedRoles={['MANAGER']}>
                      <ManagerReportsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Employee Routes */}
                <Route
                  path="/employee"
                  element={
                    <ProtectedRoute allowedRoles={['EMPLOYEE']}>
                      <EmployeeDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/employee/tasks"
                  element={
                    <ProtectedRoute allowedRoles={['EMPLOYEE']}>
                      <EmployeeTasksPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/employee/projects"
                  element={
                    <ProtectedRoute allowedRoles={['EMPLOYEE']}>
                      <EmployeeProjectsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/employee/schedule"
                  element={
                    <ProtectedRoute allowedRoles={['EMPLOYEE']}>
                      <EmployeeSchedulePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/employee/leaves"
                  element={
                    <ProtectedRoute allowedRoles={['EMPLOYEE']}>
                      <EmployeeLeavesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/employee/files"
                  element={
                    <ProtectedRoute allowedRoles={['EMPLOYEE']}>
                      <EmployeeFilesPage />
                    </ProtectedRoute>
                  }
                />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;

# WorkHive Web Application

A React + Vite + TypeScript web application for **WorkHive**, built to share the same Django REST Framework backend and MySQL database (`workhive_db`) as the existing WorkHive Android application.

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4
- **Routing & HTTP:** React Router DOM, Axios (with JWT access + automatic refresh token handling)
- **Icons:** Lucide React
- **Backend (Existing, Unmodified):** Django 4.2.11 + Django REST Framework + SimpleJWT + MySQL (`workhive_db`)

## System Architecture

```text
WorkHive Android App (Java) ──┐
                              ├──▶ Django REST API (/api/*) ──▶ MySQL (workhive_db)
WorkHive Web App (React/Vite) ┘
```

In local development, Vite proxies `/api` and `/media` requests to `http://127.0.0.1:8000` so no backend CORS changes are required.

## Folder Structure

```text
web-app/
├── .env / .env.example
├── vite.config.ts
├── src/
│   ├── components/ui/      # Reusable Button, Input, Card, StatCard, Badge, Modal, Table, Skeleton, Avatar, EmptyState
│   ├── hooks/              # useDebounce
│   ├── layouts/            # Responsive DashboardLayout (sidebar, mobile drawer, navbar, unread badge)
│   ├── pages/
│   │   ├── admin/          # AdminDashboardPage, AdminCreateUserPage
│   │   ├── director/       # DirectorDashboardPage, DirectorProjectsPage, DirectorTeamsPage, DirectorUsersPage, DirectorReportsPage
│   │   ├── employee/       # EmployeeDashboardPage, EmployeeTasksPage, EmployeeProjectsPage, EmployeeSchedulePage, EmployeeLeavesPage, EmployeeFilesPage
│   │   ├── hr/             # HrDashboardPage, HrEmployeesPage, HrEmployeeDetailPage, HrLeavesPage
│   │   ├── manager/        # ManagerDashboardPage, ManagerProjectsPage, ManagerCreateProjectPage, ManagerTeamsPage, ManagerCreateTeamPage, ManagerTasksPage, ManagerSendRequestPage, ManagerReportsPage
│   │   └── shared/         # NotificationsPage, ProfilePage, AssistantPage, SendNotificationPage
│   ├── routes/             # ProtectedRoute (JWT + role guard)
│   ├── services/           # Centralized Axios apiClient + modular endpoint services
│   ├── store/              # AuthContext, ToastContext
│   ├── types/              # TypeScript interfaces matching Django serializers
│   └── utils/              # Media URL resolution, date/error formatters
```

## Role-Based Features Implemented

- **Admin (`/admin`):** List & filter users by role, create accounts (`EMPLOYEE`, `MANAGER`, `HR`, `DIRECTOR`) with photo/resume upload, edit users, delete users.
- **Director (`/director`):** Company KPIs, approve/reject manager requests with comments, view all projects/teams/people, live analytics reports, send role/user notifications.
- **Manager (`/manager`):** Active projects & pending task stats, create projects (with files & team assignment), assign teams, create teams (up to 6 members), view team member profiles, review today's team tasks, review leaves, send requests to Director, send notifications, manager reports.
- **HR (`/hr`):** Employee directory, employee detail view (profile, resume download, assigned projects), leave dashboard & approve/reject workflows.
- **Employee (`/employee`):** Daily dashboard (pending/completed tasks, hours logged, report status, urgent banner, schedule), create/update today's daily task, view assigned projects, manage reminders, apply/track leaves, upload/delete personal work files.
- **Shared (`/notifications`, `/profile`, `/assistant`):** Notification center with unread count & mark-read, profile editing with photo upload, and **WorkHive AI Assistant** integrated with `POST /api/chatbot/ask/`.

## Installation & Execution

1. **Start the existing Django backend** (from `C:\Users\ruban\OneDrive\Documents\Desktop\workhive\workhive`):
   ```powershell
   ..\venv\Scripts\python.exe manage.py runserver 0.0.0.0:8000
   ```
2. **Install & run the web app** (from `web-app/`):
   ```powershell
   npm.cmd install
   npm.cmd run dev
   ```
3. Open `http://localhost:5173` in your browser and log in with any existing user account from `workhive_db`.

## Environment Variables

See `.env.example`:
- `VITE_API_BASE_URL` — Leave empty in development to use Vite's `/api` proxy. Set to your backend origin in production (e.g., `https://api.yourdomain.com`).
- `VITE_MEDIA_BASE_URL` — Leave empty in development to use Vite's `/media` proxy. Set to your backend media origin in production.

## Production Build

```powershell
npm.cmd run build
```

Outputs optimized static assets to `web-app/dist/`.

## Known Backend Limitations (Preserved Without Modifying Backend)

- **Manager Task Status Update (`PUT /api/tasks/manager/task/<id>/update/`):** The existing Django view updates `task.status` in MySQL, then references an undefined `serializer.data` variable, returning HTTP 500. The UI handles this gracefully and refreshes the list.
- **Project Status Update (`PATCH /api/projects/<id>/status/`):** Existing Django view validates `['PENDING', 'IN_PROGRESS', 'COMPLETED']` instead of `Project.STATUS_CHOICES` (`ACTIVE`, `COMPLETED`, `ON_HOLD`, `AT_RISK`).
- **Android UI-only Screens Without Backend Endpoints:** Self-registration, forgot password/OTP, HR attendance tracking, HR employee creation, Admin leave submission, and support requests have no backend endpoints in Django and were intentionally not mocked.
- **CORS:** `django-cors-headers` is not installed in the backend; Vite proxy handles dev requests, and production deployments should serve both behind the same origin or enable CORS on the server.

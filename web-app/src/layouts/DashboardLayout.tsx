import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bot,
  Briefcase,
  CalendarClock,
  CalendarDays,
  CheckSquare,
  FileText,
  FolderKanban,
  Home,
  LogOut,
  Menu,
  PieChart,
  Send,
  UserCircle,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { notificationsService } from '../services';
import { Avatar } from '../components/ui';
import type { UserRole } from '../types';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
}

function getRoleNavItems(role?: UserRole): NavItem[] {
  switch (role) {
    case 'DIRECTOR':
      return [
        { to: '/director', label: 'Dashboard', icon: <Home className="h-4 w-4" />, end: true },
        { to: '/director/projects', label: 'Projects', icon: <FolderKanban className="h-4 w-4" /> },
        { to: '/director/teams', label: 'Teams', icon: <Users className="h-4 w-4" /> },
        { to: '/director/users', label: 'People', icon: <UserCircle className="h-4 w-4" /> },
        { to: '/director/reports', label: 'Reports', icon: <PieChart className="h-4 w-4" /> },
        { to: '/director/notifications/send', label: 'Send Notice', icon: <Send className="h-4 w-4" /> },
      ];
    case 'MANAGER':
      return [
        { to: '/manager', label: 'Dashboard', icon: <Home className="h-4 w-4" />, end: true },
        { to: '/manager/projects', label: 'Projects', icon: <FolderKanban className="h-4 w-4" /> },
        { to: '/manager/teams', label: 'Teams', icon: <Users className="h-4 w-4" /> },
        { to: '/manager/tasks', label: 'Team Tasks', icon: <CheckSquare className="h-4 w-4" /> },
        { to: '/manager/leaves', label: 'Leave Requests', icon: <CalendarDays className="h-4 w-4" /> },
        { to: '/manager/requests/new', label: 'Director Request', icon: <Briefcase className="h-4 w-4" /> },
        { to: '/manager/notifications/send', label: 'Send Notice', icon: <Send className="h-4 w-4" /> },
        { to: '/manager/reports', label: 'Reports', icon: <PieChart className="h-4 w-4" /> },
      ];
    case 'EMPLOYEE':
      return [
        { to: '/employee', label: 'Dashboard', icon: <Home className="h-4 w-4" />, end: true },
        { to: '/employee/tasks', label: 'My Tasks', icon: <CheckSquare className="h-4 w-4" /> },
        { to: '/employee/projects', label: 'Projects', icon: <FolderKanban className="h-4 w-4" /> },
        { to: '/employee/schedule', label: 'Schedule', icon: <CalendarClock className="h-4 w-4" /> },
        { to: '/employee/leaves', label: 'Leave Requests', icon: <CalendarDays className="h-4 w-4" /> },
        { to: '/employee/files', label: 'My Files', icon: <FileText className="h-4 w-4" /> },
      ];
    case 'HR':
      return [
        { to: '/hr', label: 'Dashboard', icon: <Home className="h-4 w-4" />, end: true },
        { to: '/hr/employees', label: 'Employees', icon: <Users className="h-4 w-4" /> },
        { to: '/hr/leaves', label: 'Leave Management', icon: <CalendarDays className="h-4 w-4" /> },
      ];
    case 'ADMIN':
      return [
        { to: '/admin', label: 'User Management', icon: <Users className="h-4 w-4" />, end: true },
        { to: '/admin/users/new', label: 'Create Account', icon: <UserPlus className="h-4 w-4" /> },
      ];
    default:
      return [];
  }
}

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const roleNav = getRoleNavItems(user?.role);

  useEffect(() => {
    let active = true;
    const fetchCount = async () => {
      try {
        const res = await notificationsService.getUnreadCount();
        if (active) setUnreadCount(res.unread_count);
      } catch {
        // Silent fail on badge polling
      }
    };
    fetchCount();
    const interval = window.setInterval(fetchCount, 30000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
      isActive
        ? 'bg-[#FFC107] text-[#212121] font-semibold shadow-xs'
        : 'text-[#757575] hover:bg-[#FFF9C4]/70 hover:text-[#212121]'
    }`;

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-amber-100">
      <div>
        <div className="flex items-center justify-between px-5 py-5 border-b border-amber-100">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFC107] text-[#212121] font-extrabold shadow-xs">
              W
            </div>
            <div>
              <span className="block text-base font-extrabold tracking-tight text-[#212121]">
                WorkHive
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#FFA000]">
                {user?.role || 'Workspace'}
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="p-3 space-y-1">
          {roleNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={navLinkClass}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}

          <div className="my-3 border-t border-neutral-100 pt-3 space-y-1">
            <NavLink
              to="/notifications"
              onClick={() => setSidebarOpen(false)}
              className={navLinkClass}
            >
              <Bell className="h-4 w-4" />
              <span className="flex-1">Notifications</span>
              {unreadCount > 0 && (
                <span className="rounded-full bg-[#F44336] px-2 py-0.5 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </NavLink>
            <NavLink
              to="/assistant"
              onClick={() => setSidebarOpen(false)}
              className={navLinkClass}
            >
              <Bot className="h-4 w-4" />
              <span>AI Assistant</span>
            </NavLink>
            <NavLink
              to="/profile"
              onClick={() => setSidebarOpen(false)}
              className={navLinkClass}
            >
              <UserCircle className="h-4 w-4" />
              <span>Profile &amp; Settings</span>
            </NavLink>
          </div>
        </nav>
      </div>

      <div className="border-t border-amber-100 p-4">
        <div className="flex items-center gap-3 mb-3">
          <Avatar src={user?.profile_photo} name={user?.full_name} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#212121]">
              {user?.full_name || 'User'}
            </p>
            <p className="truncate text-xs text-[#757575]">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFFDE7] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-amber-100 bg-white/90 backdrop-blur-md px-4 sm:px-6 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-xl p-2 text-[#212121] hover:bg-[#FFF9C4] transition-colors"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium text-[#757575] hidden sm:inline">
              Welcome back, <strong className="text-[#212121]">{user?.full_name}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/assistant"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF9C4] px-3 py-1.5 text-xs font-semibold text-[#212121] hover:bg-[#FFC107] transition-colors"
            >
              <Bot className="h-4 w-4 text-[#FFA000]" />
              <span className="hidden sm:inline">WorkHive AI</span>
            </Link>
            <Link
              to="/notifications"
              className="relative rounded-xl p-2 text-[#212121] hover:bg-[#FFF9C4] transition-colors"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F44336] px-1 text-[10px] font-bold text-white">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>
            <Link to="/profile" className="ml-1" aria-label="Profile">
              <Avatar src={user?.profile_photo} name={user?.full_name} size="sm" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

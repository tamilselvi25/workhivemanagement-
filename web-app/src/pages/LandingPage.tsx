import { Link } from 'react-router-dom';
import { ArrowRight, Bot, CheckCircle2, FolderKanban, ShieldCheck, Users } from 'lucide-react';
import { getRoleHomeRoute, useAuth } from '../store/AuthContext';
import { Button } from '../components/ui';

export function LandingPage() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="min-h-screen bg-[#FFFDE7] text-[#212121] flex flex-col">
      <header className="border-b border-amber-100 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFC107] font-extrabold text-lg text-[#212121] shadow-xs">
              W
            </div>
            <div>
              <span className="block text-lg font-extrabold tracking-tight">WorkHive</span>
              <span className="block text-[11px] font-medium text-[#757575]">
                Professional Work Management Solution
              </span>
            </div>
          </div>

          <Link to={isAuthenticated && user ? getRoleHomeRoute(user.role) : '/login'}>
            <Button size="md" icon={<ArrowRight className="h-4 w-4" />}>
              {isAuthenticated ? 'Go to Dashboard' : 'Login'}
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-20 grid gap-10 lg:grid-cols-2 lg:items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-[#FFF9C4] px-3.5 py-1 text-xs font-semibold text-amber-950">
              <ShieldCheck className="h-3.5 w-3.5 text-[#FFA000]" />
              Unified Android &amp; Web Platform
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Manage projects, teams, and daily work in one{' '}
              <span className="text-[#FFA000]">WorkHive</span>.
            </h1>
            <p className="text-base sm:text-lg text-[#757575] leading-relaxed max-w-xl">
              Role-based workspace for Directors, Managers, HR, Admins, and Employees — synced in
              real time with your existing WorkHive database and mobile app.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to={isAuthenticated && user ? getRoleHomeRoute(user.role) : '/login'}>
                <Button size="lg" icon={<ArrowRight className="h-4 w-4" />}>
                  Get Started
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF9C4] text-[#FFA000]">
                <FolderKanban className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-base">Projects &amp; Approvals</h3>
              <p className="mt-1 text-sm text-[#757575]">
                Track active projects, assign teams, and process manager budget or timeline requests.
              </p>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#C8E6C9]/60 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-base">Daily Tasks &amp; Leaves</h3>
              <p className="mt-1 text-sm text-[#757575]">
                Log daily work hours, schedule reminders, and manage employee leave workflows.
              </p>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#BBDEFB]/60 text-blue-700">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-base">5 Role Dashboards</h3>
              <p className="mt-1 text-sm text-[#757575]">
                Dedicated views for Admin, Director, Manager, HR, and Employee accounts.
              </p>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8BBD0]/50 text-pink-700">
                <Bot className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-base">WorkHive AI Assistant</h3>
              <p className="mt-1 text-sm text-[#757575]">
                Built-in RAG assistant to answer workplace, leave, task, and profile questions.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

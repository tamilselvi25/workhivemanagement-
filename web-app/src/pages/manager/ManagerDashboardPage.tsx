import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CheckSquare,
  Clock,
  FolderKanban,
  FolderPlus,
  Send,
  UserPlus,
  Users,
} from 'lucide-react';
import { tasksService, usersService } from '../../services';
import type { RoleDashboardResponse } from '../../types';
import { Button, Card, CardSkeleton, EmptyState, StatCard, StatusBadge } from '../../components/ui';
import { extractApiError, formatDate } from '../../utils/formatters';

export function ManagerDashboardPage() {
  const [dash, setDash] = useState<RoleDashboardResponse | null>(null);
  const [taskDash, setTaskDash] = useState<{
    total_employees: number;
    today_pending_tasks: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [d, td] = await Promise.all([
          usersService.getDashboard(),
          tasksService.getManagerDashboard(),
        ]);
        if (!active) return;
        setDash(d);
        setTaskDash(td);
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load manager dashboard.'));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50 text-center py-8">
        <p className="text-sm text-red-700">{error}</p>
      </Card>
    );
  }

  const reviewTasks = dash?.tasks_to_review || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#212121]">Manager Dashboard</h1>
          <p className="text-sm text-[#757575]">
            Oversee active projects, team task updates, and Director requests.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/manager/projects/new">
            <Button size="sm" icon={<FolderPlus className="h-4 w-4" />}>
              New Project
            </Button>
          </Link>
          <Link to="/manager/teams/new">
            <Button variant="secondary" size="sm" icon={<UserPlus className="h-4 w-4" />}>
              Create Team
            </Button>
          </Link>
          <Link to="/manager/requests/new">
            <Button variant="outline" size="sm" icon={<Briefcase className="h-4 w-4" />}>
              Request Director
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Active Projects"
          value={dash?.stats?.active_projects ?? 0}
          tone="yellow"
          icon={<FolderKanban className="h-5 w-5" />}
        />
        <StatCard
          label="Pending Tasks"
          value={dash?.stats?.pending_tasks ?? taskDash?.today_pending_tasks ?? 0}
          tone="amber"
          icon={<Clock className="h-5 w-5" />}
        />
        <StatCard
          label="Assigned Workers"
          value={taskDash?.total_employees ?? 0}
          tone="blue"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Today's Submissions"
          value={reviewTasks.length}
          tone="green"
          icon={<CheckSquare className="h-5 w-5" />}
        />
      </div>

      <Card className="bg-[#FFFDE7] border-amber-200">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-[#212121]">Quick Actions</h2>
            <p className="text-xs text-[#757575]">Jump straight to common manager workflows.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/manager/projects">
              <Button variant="outline" size="sm">
                Assign Teams
              </Button>
            </Link>
            <Link to="/manager/leaves">
              <Button variant="outline" size="sm">
                Review Leaves
              </Button>
            </Link>
            <Link to="/manager/notifications/send">
              <Button variant="outline" size="sm" icon={<Send className="h-3.5 w-3.5" />}>
                Notify Team
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#212121]">Review Work (Today)</h2>
          <Link to="/manager/tasks" className="text-sm font-semibold text-[#FFA000] hover:underline">
            View all team tasks
          </Link>
        </div>

        {reviewTasks.length === 0 ? (
          <EmptyState
            icon={<CheckSquare className="h-6 w-6" />}
            title="No task updates today"
            description="Daily task updates submitted by your team members will appear here."
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {reviewTasks.map((t) => (
              <Card key={t.id} className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-bold text-[#212121] truncate">{t.task_name}</h3>
                  <p className="text-xs text-[#757575] mt-0.5">
                    {t.employee_name} · {t.hours}h · {formatDate(t.date)}
                  </p>
                </div>
                <StatusBadge status={t.status} />
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

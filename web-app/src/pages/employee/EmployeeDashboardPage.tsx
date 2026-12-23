import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  Upload,
} from 'lucide-react';
import { usersService } from '../../services';
import type { RoleDashboardResponse } from '../../types';
import { Badge, Button, Card, CardSkeleton, EmptyState, StatCard } from '../../components/ui';
import { extractApiError } from '../../utils/formatters';

export function EmployeeDashboardPage() {
  const [dash, setDash] = useState<RoleDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await usersService.getDashboard();
        if (active) setDash(data);
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load employee dashboard.'));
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

  const schedule = dash?.today_schedule || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#212121]">Employee Dashboard</h1>
          <p className="text-sm text-[#757575]">
            Track your daily tasks, logged hours, schedule, and leave requests.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/employee/tasks">
            <Button size="sm">Update Today&apos;s Task</Button>
          </Link>
          <Link to="/employee/leaves">
            <Button variant="secondary" size="sm" icon={<CalendarDays className="h-4 w-4" />}>
              Apply Leave
            </Button>
          </Link>
        </div>
      </div>

      {dash?.urgent_banner?.visible && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-[#F44336] px-4 py-3 text-white shadow-xs">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <p className="text-sm font-semibold">{dash.urgent_banner.text}</p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Pending Tasks"
          value={dash?.stats?.pending_tasks ?? 0}
          tone="yellow"
          icon={<Clock className="h-5 w-5" />}
        />
        <StatCard
          label="Completed Today"
          value={dash?.stats?.completed_today ?? 0}
          tone="green"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        <StatCard
          label="Hours Logged Today"
          value={`${dash?.stats?.hours_logged ?? '0'}h`}
          tone="blue"
          icon={<CalendarClock className="h-5 w-5" />}
        />
        <StatCard
          label="Today's Report"
          value={dash?.report_status || 'Not Updated'}
          tone="pink"
          icon={<FileText className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#212121]">Today&apos;s Schedule &amp; Reminders</h2>
            <Link
              to="/employee/schedule"
              className="text-sm font-semibold text-[#FFA000] hover:underline"
            >
              Manage schedule
            </Link>
          </div>
          {schedule.length === 0 ? (
            <EmptyState
              icon={<CalendarClock className="h-6 w-6" />}
              title="No reminders scheduled"
              description="Add reminders to keep track of meetings and deadlines."
              action={
                <Link to="/employee/schedule">
                  <Button size="sm">Add Reminder</Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {schedule.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-amber-100 bg-[#FFFDE7]/60 p-3.5"
                >
                  <div>
                    <h3 className="font-bold text-sm text-[#212121]">{item.title}</h3>
                    {item.description && (
                      <p className="text-xs text-[#757575] mt-0.5">{item.description}</p>
                    )}
                    {item.participants && (
                      <p className="text-xs text-neutral-500 mt-1">
                        Participants / Days: {item.participants}
                      </p>
                    )}
                  </div>
                  <Badge tone="yellow">{item.reminder_time}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="space-y-3">
          <h2 className="text-lg font-bold text-[#212121]">Quick Actions</h2>
          <div className="space-y-2.5">
            <Link
              to="/employee/tasks"
              className="flex items-center justify-between rounded-xl border border-neutral-200 p-3 hover:bg-[#FFF9C4]/60 transition-colors"
            >
              <span className="text-sm font-semibold text-[#212121]">Update Daily Report</span>
              <Clock className="h-4 w-4 text-[#FFA000]" />
            </Link>
            <Link
              to="/employee/files"
              className="flex items-center justify-between rounded-xl border border-neutral-200 p-3 hover:bg-[#FFF9C4]/60 transition-colors"
            >
              <span className="text-sm font-semibold text-[#212121]">Upload Work Files</span>
              <Upload className="h-4 w-4 text-[#FFA000]" />
            </Link>
            <Link
              to="/employee/projects"
              className="flex items-center justify-between rounded-xl border border-neutral-200 p-3 hover:bg-[#FFF9C4]/60 transition-colors"
            >
              <span className="text-sm font-semibold text-[#212121]">View Assigned Projects</span>
              <FileText className="h-4 w-4 text-[#FFA000]" />
            </Link>
            <Link
              to="/employee/leaves"
              className="flex items-center justify-between rounded-xl border border-neutral-200 p-3 hover:bg-[#FFF9C4]/60 transition-colors"
            >
              <span className="text-sm font-semibold text-[#212121]">Request Leave</span>
              <CalendarDays className="h-4 w-4 text-[#FFA000]" />
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

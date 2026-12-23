import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, CalendarClock, CheckCircle2, Users } from 'lucide-react';
import { leavesService, usersService } from '../../services';
import type { LeaveDashboard, UserListItem } from '../../types';
import { Avatar, Button, Card, CardSkeleton, EmptyState, StatCard } from '../../components/ui';
import { extractApiError } from '../../utils/formatters';

export function HrDashboardPage() {
  const [employees, setEmployees] = useState<UserListItem[]>([]);
  const [leaveStats, setLeaveStats] = useState<LeaveDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [empList, leaves] = await Promise.all([
          usersService.getHREmployees(),
          leavesService.getLeaveDashboard(),
        ]);
        if (!active) return;
        setEmployees(empList);
        setLeaveStats(leaves);
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load HR dashboard.'));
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
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#212121]">HR Dashboard</h1>
          <p className="text-sm text-[#757575]">
            Manage employee directory, resumes, and leave approvals.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/hr/leaves">
            <Button icon={<CalendarClock className="h-4 w-4" />}>Leave Management</Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Employees"
          value={employees.length}
          tone="blue"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Pending Leaves"
          value={leaveStats?.pending ?? 0}
          tone="yellow"
          icon={<CalendarClock className="h-5 w-5" />}
        />
        <StatCard
          label="Approved Leaves"
          value={leaveStats?.approved ?? 0}
          tone="green"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        <StatCard
          label="Leaves This Month"
          value={leaveStats?.this_month ?? 0}
          tone="pink"
          icon={<CalendarCheck className="h-5 w-5" />}
        />
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[#212121]">Employee Directory</h2>
          <Link
            to="/hr/employees"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#FFA000] hover:underline"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {employees.length === 0 ? (
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title="No employees found"
            description="Employees created by Admin will appear here."
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {employees.slice(0, 6).map((emp) => (
              <Link
                key={emp.id}
                to={`/hr/employees/${emp.id}`}
                className="flex items-center gap-3 rounded-xl border border-neutral-100 p-3.5 hover:border-amber-300 hover:bg-[#FFFDE7]/60 transition-all"
              >
                <Avatar src={emp.profile_photo} name={emp.full_name} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#212121]">{emp.full_name}</p>
                  <p className="truncate text-xs text-[#757575]">{emp.email}</p>
                  {emp.phone_number && (
                    <p className="text-xs text-neutral-400">{emp.phone_number}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { FolderKanban, PieChart, Users } from 'lucide-react';
import { projectsService, teamsService, usersService } from '../../services';
import type { ProjectItem, TeamItem, UserListItem } from '../../types';
import { Card, CardSkeleton, StatCard } from '../../components/ui';
import { extractApiError } from '../../utils/formatters';

export function DirectorReportsPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [teams, setTeams] = useState<TeamItem[]>([]);
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [p, t, u] = await Promise.all([
          projectsService.getDirectorProjects(),
          teamsService.getDirectorTeams(),
          usersService.getDirectorUsers(),
        ]);
        if (!active) return;
        setProjects(p);
        setTeams(t);
        setUsers(u);
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load reports.'));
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
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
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

  const statuses = ['ACTIVE', 'COMPLETED', 'ON_HOLD', 'AT_RISK'];
  const statusCounts = statuses.map((s) => ({
    status: s,
    count: projects.filter((p) => p.status === s).length,
  }));
  const avgProgress =
    projects.length > 0
      ? Math.round(projects.reduce((acc, p) => acc + (p.progress || 0), 0) / projects.length)
      : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#212121]">Reports &amp; Analytics</h1>
        <p className="text-sm text-[#757575]">
          Live project status distribution and organization metrics from your database.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Projects"
          value={projects.length}
          subtitle={`Avg. progress ${avgProgress}%`}
          tone="yellow"
          icon={<FolderKanban className="h-5 w-5" />}
        />
        <StatCard
          label="Total Teams"
          value={teams.length}
          tone="blue"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Active Workforce"
          value={users.length}
          tone="green"
          icon={<PieChart className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-[#212121]">Project Status Breakdown</h2>
          <div className="space-y-3">
            {statusCounts.map((item) => {
              const pct = projects.length ? Math.round((item.count / projects.length) * 100) : 0;
              return (
                <div key={item.status} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[#212121]">{item.status.replace('_', ' ')}</span>
                    <span className="text-[#757575]">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-neutral-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        item.status === 'COMPLETED' || item.status === 'ACTIVE'
                          ? 'bg-[#4CAF50]'
                          : item.status === 'AT_RISK'
                            ? 'bg-[#F44336]'
                            : 'bg-[#FFC107]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-[#212121]">Workforce Composition</h2>
          <div className="space-y-3">
            {(['MANAGER', 'HR', 'EMPLOYEE'] as const).map((role) => {
              const count = users.filter((u) => u.role === role).length;
              const pct = users.length ? Math.round((count / users.length) * 100) : 0;
              return (
                <div key={role} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[#212121]">{role}</span>
                    <span className="text-[#757575]">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-neutral-100 overflow-hidden">
                    <div className="h-full rounded-full bg-[#FFC107]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { FolderKanban, Users } from 'lucide-react';
import { projectsService, teamsService } from '../../services';
import type { ProjectItem, TeamItem } from '../../types';
import { Card, CardSkeleton, StatCard, StatusBadge } from '../../components/ui';
import { extractApiError } from '../../utils/formatters';

export function ManagerReportsPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [teams, setTeams] = useState<TeamItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [p, t] = await Promise.all([
          projectsService.getManagerProjects(),
          teamsService.getManagerTeams(),
        ]);
        if (!active) return;
        setProjects(p);
        setTeams(t);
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
      <div className="grid gap-4 sm:grid-cols-2">
        <CardSkeleton />
        <CardSkeleton />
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

  const totalMembers = teams.reduce((sum, t) => sum + (t.members_count || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#212121]">Manager Reports</h1>
        <p className="text-sm text-[#757575]">Live summary of your managed projects and teams.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          label="Managed Projects"
          value={projects.length}
          tone="yellow"
          icon={<FolderKanban className="h-5 w-5" />}
        />
        <StatCard
          label="Managed Teams"
          value={teams.length}
          subtitle={`${totalMembers} total members`}
          tone="blue"
          icon={<Users className="h-5 w-5" />}
        />
      </div>

      <Card className="space-y-3">
        <h2 className="text-lg font-bold text-[#212121]">Project Progress Overview</h2>
        {projects.length === 0 ? (
          <p className="text-sm text-[#757575]">No projects created yet.</p>
        ) : (
          <div className="space-y-3">
            {projects.map((p) => (
              <div key={p.id} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-[#212121]">{p.title || p.name}</span>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={p.status} />
                    <span className="text-xs font-bold">{p.progress}%</span>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-neutral-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#FFC107]"
                    style={{ width: `${Math.min(100, Math.max(0, p.progress))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

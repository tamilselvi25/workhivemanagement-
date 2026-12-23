import { useEffect, useState } from 'react';
import { FolderKanban } from 'lucide-react';
import { projectsService } from '../../services';
import type { ProjectItem } from '../../types';
import { Card, CardSkeleton, EmptyState, StatusBadge } from '../../components/ui';
import { extractApiError, formatDate } from '../../utils/formatters';

export function EmployeeProjectsPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await projectsService.getEmployeeProjects();
        if (active) setProjects(data);
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load assigned projects.'));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#212121]">Assigned Projects</h1>
        <p className="text-sm text-[#757575]">Projects assigned to your teams.</p>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <Card className="border-red-200 bg-red-50 text-center py-8">
          <p className="text-sm text-red-700">{error}</p>
        </Card>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-6 w-6" />}
          title="No assigned projects"
          description="You will see projects here once your manager assigns your team."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <Card key={p.id} className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-[#212121]">{p.title || p.name}</h3>
                  {p.team_name && (
                    <p className="text-xs font-medium text-[#FFA000]">Team: {p.team_name}</p>
                  )}
                </div>
                <StatusBadge status={p.status} />
              </div>
              <div className="text-xs text-[#757575] space-y-1">
                <p>Managed by: {p.managed_by || '—'}</p>
                <p>Deadline: {formatDate(p.deadline)}</p>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#757575]">Progress</span>
                  <span className="font-bold text-[#212121]">{p.progress}%</span>
                </div>
                <div className="h-2 rounded-full bg-neutral-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#FFC107]"
                    style={{ width: `${Math.min(100, Math.max(0, p.progress))}%` }}
                  />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

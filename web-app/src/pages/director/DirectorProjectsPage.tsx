import { useEffect, useState } from 'react';
import { FolderKanban, Search } from 'lucide-react';
import { projectsService } from '../../services';
import type { ProjectItem } from '../../types';
import { Card, CardSkeleton, EmptyState, Input, StatusBadge } from '../../components/ui';
import { useDebounce } from '../../hooks/useDebounce';
import { extractApiError, formatDate } from '../../utils/formatters';

const STATUS_TABS = [
  { value: '', label: 'All Projects' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'ON_HOLD', label: 'On Hold' },
  { value: 'AT_RISK', label: 'At Risk' },
];

export function DirectorProjectsPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await projectsService.getDirectorProjects();
        if (active) setProjects(data);
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load projects.'));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filtered = projects.filter((p) => {
    if (statusFilter && p.status !== statusFilter) return false;
    if (!debouncedSearch.trim()) return true;
    const q = debouncedSearch.toLowerCase();
    return (
      (p.title || p.name || '').toLowerCase().includes(q) ||
      (p.managed_by || '').toLowerCase().includes(q) ||
      (p.team_name || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#212121]">All Company Projects</h1>
        <p className="text-sm text-[#757575]">Track project status, assigned teams, and progress.</p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={() => setStatusFilter(t.value)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === t.value
                  ? 'bg-[#FFC107] text-[#212121]'
                  : 'bg-white border border-neutral-200 text-[#757575] hover:bg-neutral-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="w-full sm:w-64">
          <Input
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <Card className="border-red-200 bg-red-50 text-center py-8">
          <p className="text-sm text-red-700">{error}</p>
        </Card>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-6 w-6" />}
          title="No projects found"
          description="No projects match the current filter."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <Card key={p.id} className="flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-[#212121]">{p.title || p.name}</h3>
                  <StatusBadge status={p.status} />
                </div>
                <div className="text-xs text-[#757575] space-y-1">
                  <p>Manager: {p.managed_by || '—'}</p>
                  <p>Team: {p.team_name || 'Unassigned'}</p>
                  <p>Deadline: {formatDate(p.deadline)}</p>
                </div>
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

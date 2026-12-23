import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban, FolderPlus, Users } from 'lucide-react';
import { projectsService, teamsService } from '../../services';
import type { ProjectItem, TeamItem } from '../../types';
import {
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  Modal,
  Select,
  StatusBadge,
} from '../../components/ui';
import { useToast } from '../../store/ToastContext';
import { extractApiError, formatDate } from '../../utils/formatters';

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'ON_HOLD', label: 'On Hold' },
  { value: 'AT_RISK', label: 'At Risk' },
];

export function ManagerProjectsPage() {
  const { showToast } = useToast();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [teams, setTeams] = useState<TeamItem[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [assigningProject, setAssigningProject] = useState<ProjectItem | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [assigning, setAssigning] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const [projList, teamList] = await Promise.all([
        projectsService.getManagerProjects(statusFilter || undefined),
        teamsService.getManagerTeams(),
      ]);
      setProjects(projList);
      setTeams(teamList);
      if (teamList[0]) setSelectedTeamId(String(teamList[0].id));
    } catch (err) {
      showToast(extractApiError(err, 'Failed to load projects.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, showToast]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleAssignTeam = async () => {
    if (!assigningProject || !selectedTeamId) return;
    setAssigning(true);
    try {
      await projectsService.assignTeam(assigningProject.id, Number(selectedTeamId));
      showToast('Project assigned to team successfully.', 'success');
      setAssigningProject(null);
      loadProjects();
    } catch (err) {
      showToast(extractApiError(err, 'Failed to assign team.'), 'error');
    } finally {
      setAssigning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#212121]">My Projects</h1>
          <p className="text-sm text-[#757575]">Create client projects and assign them to teams.</p>
        </div>
        <Link to="/manager/projects/new">
          <Button icon={<FolderPlus className="h-4 w-4" />}>Add Client Project</Button>
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((t) => (
          <button
            key={t.label}
            type="button"
            onClick={() => setStatusFilter(t.value)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
              statusFilter === t.value
                ? 'bg-[#FFC107] text-[#212121]'
                : 'bg-white border border-neutral-200 text-[#757575] hover:bg-neutral-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-6 w-6" />}
          title="No projects found"
          description="Create your first project to get started."
          action={
            <Link to="/manager/projects/new">
              <Button size="sm">Create Project</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <Card key={p.id} className="flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-[#212121]">{p.title || p.name}</h3>
                  <StatusBadge status={p.status} />
                </div>
                <p className="text-xs text-[#757575]">Deadline: {formatDate(p.deadline)}</p>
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
              </div>

              <div className="pt-3 border-t border-neutral-100 flex justify-end">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={teams.length === 0}
                  onClick={() => setAssigningProject(p)}
                  icon={<Users className="h-3.5 w-3.5" />}
                >
                  Assign Team
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={!!assigningProject}
        onClose={() => setAssigningProject(null)}
        title={`Assign Team — ${assigningProject?.title || ''}`}
      >
        <div className="space-y-4">
          <Select
            label="Select Team"
            value={selectedTeamId}
            onChange={(e) => setSelectedTeamId(e.target.value)}
            options={teams.map((t) => ({
              value: String(t.id),
              label: `${t.team_name} (${t.team_code})`,
            }))}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAssigningProject(null)}>
              Cancel
            </Button>
            <Button loading={assigning} onClick={handleAssignTeam}>
              Assign Project
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

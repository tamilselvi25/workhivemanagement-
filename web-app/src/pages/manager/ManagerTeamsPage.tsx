import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, Users } from 'lucide-react';
import { teamsService, usersService } from '../../services';
import type { ManagerEmployeeDetail, TeamDetail, TeamItem } from '../../types';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  Modal,
  Skeleton,
} from '../../components/ui';
import { extractApiError, formatDate } from '../../utils/formatters';

export function ManagerTeamsPage() {
  const [teams, setTeams] = useState<TeamItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [detail, setDetail] = useState<TeamDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [empDetail, setEmpDetail] = useState<ManagerEmployeeDetail | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await teamsService.getManagerTeams();
        if (active) setTeams(data);
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load teams.'));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const openTeam = async (id: number) => {
    setDetailLoading(true);
    setDetail({ id, team_name: 'Loading...', team_code: '', members: [] });
    try {
      const data = await teamsService.getManagerTeamDetail(id);
      setDetail(data);
    } catch {
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const openMember = async (id: number) => {
    try {
      const data = await usersService.getManagerEmployeeDetail(id);
      setEmpDetail(data);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#212121]">My Teams</h1>
          <p className="text-sm text-[#757575]">View your teams and inspect member profiles.</p>
        </div>
        <Link to="/manager/teams/new">
          <Button icon={<UserPlus className="h-4 w-4" />}>Create Team</Button>
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <Card className="border-red-200 bg-red-50 text-center py-8">
          <p className="text-sm text-red-700">{error}</p>
        </Card>
      ) : teams.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No teams yet"
          description="Create a team to organize your employees and assign projects."
          action={
            <Link to="/manager/teams/new">
              <Button size="sm">Create Team</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((t) => (
            <Card key={t.id} onClick={() => openTeam(t.id)} className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-[#212121]">{t.team_name}</h3>
                  <p className="text-xs font-semibold text-[#FFA000]">{t.team_code}</p>
                </div>
                <Badge tone="blue">{t.members_count ?? 0} members</Badge>
              </div>
              <p className="text-xs text-[#757575]">Created {formatDate(t.created_at)}</p>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={detail ? `${detail.team_name} (${detail.team_code})` : 'Team Details'}
      >
        {detailLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : detail?.members.length === 0 ? (
          <p className="text-sm text-[#757575]">No members in this team.</p>
        ) : (
          <div className="space-y-3">
            {detail?.members.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => openMember(m.id)}
                className="w-full flex items-center gap-3 rounded-xl border border-neutral-100 p-3 text-left hover:bg-[#FFFDE7] transition-colors cursor-pointer"
              >
                <Avatar src={m.profile_photo} name={m.full_name} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm text-[#212121]">{m.full_name}</p>
                  <p className="text-xs text-[#757575] truncate">{m.email}</p>
                </div>
                <Badge tone="yellow">{m.designation || m.role}</Badge>
              </button>
            ))}
          </div>
        )}
      </Modal>

      <Modal
        open={!!empDetail}
        onClose={() => setEmpDetail(null)}
        title="Employee Profile"
      >
        {empDetail && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar src={empDetail.profile_photo} name={empDetail.full_name} size="lg" />
              <div>
                <h3 className="font-bold text-[#212121]">{empDetail.full_name}</h3>
                <p className="text-xs text-[#757575]">{empDetail.designation || empDetail.role}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm border-t border-neutral-100 pt-3">
              <div>
                <span className="block text-xs text-[#757575]">Email</span>
                <span className="font-medium break-all">{empDetail.email}</span>
              </div>
              <div>
                <span className="block text-xs text-[#757575]">Phone</span>
                <span className="font-medium">{empDetail.phone_number || '—'}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

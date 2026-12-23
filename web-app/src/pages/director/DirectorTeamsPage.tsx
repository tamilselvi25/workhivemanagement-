import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { teamsService } from '../../services';
import type { TeamDetail, TeamItem } from '../../types';
import { Avatar, Badge, Card, CardSkeleton, EmptyState, Modal, Skeleton } from '../../components/ui';
import { extractApiError, formatDate } from '../../utils/formatters';

export function DirectorTeamsPage() {
  const [teams, setTeams] = useState<TeamItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [detail, setDetail] = useState<TeamDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await teamsService.getDirectorTeams();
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
      const data = await teamsService.getDirectorTeamDetail(id);
      setDetail(data);
    } catch {
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#212121]">Teams Directory</h1>
        <p className="text-sm text-[#757575]">View all teams created by managers and their members.</p>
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
      ) : teams.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No teams found"
          description="Teams created by managers will appear here."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((t) => (
            <Card key={t.id} onClick={() => openTeam(t.id)} className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-[#212121]">{t.team_name}</h3>
                  <p className="text-xs text-[#FFA000] font-semibold">{t.team_code}</p>
                </div>
                <Badge tone="blue">{t.members_count ?? 0} members</Badge>
              </div>
              <div className="text-xs text-[#757575] space-y-1">
                <p>Created by: {t.created_by || '—'}</p>
                <p>Created: {formatDate(t.created_at)}</p>
              </div>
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
          <div className="space-y-3">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        ) : detail?.members.length === 0 ? (
          <p className="text-sm text-[#757575]">No members in this team.</p>
        ) : (
          <div className="space-y-3">
            {detail?.members.map((m) => (
              <div
                key={m.id}
                className="flex items-center gap-3 rounded-xl border border-neutral-100 p-3"
              >
                <Avatar src={m.profile_photo} name={m.full_name} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm text-[#212121]">{m.full_name}</p>
                  <p className="text-xs text-[#757575] truncate">{m.email}</p>
                </div>
                <Badge tone="yellow">{m.designation || m.role}</Badge>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}

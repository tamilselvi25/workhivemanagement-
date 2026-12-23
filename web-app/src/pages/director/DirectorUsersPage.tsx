import { useEffect, useState } from 'react';
import { Search, Users } from 'lucide-react';
import { usersService } from '../../services';
import type { ManagerEmployeeDetail, UserListItem } from '../../types';
import { Avatar, Badge, Card, EmptyState, Input, Modal, Skeleton, TableSkeleton } from '../../components/ui';
import { useDebounce } from '../../hooks/useDebounce';
import { extractApiError, formatDate } from '../../utils/formatters';

export function DirectorUsersPage() {
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const debounced = useDebounce(search, 250);

  const [empDetail, setEmpDetail] = useState<ManagerEmployeeDetail | null>(null);
  const [empLoading, setEmpLoading] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await usersService.getDirectorUsers();
        if (active) setUsers(data);
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load people directory.'));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filtered = users.filter((u) => {
    if (roleFilter && u.role !== roleFilter) return false;
    if (!debounced.trim()) return true;
    const q = debounced.toLowerCase();
    return u.full_name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  const handleOpenUser = async (u: UserListItem) => {
    if (u.role !== 'EMPLOYEE') return;
    setEmpLoading(true);
    setEmpDetail({
      id: u.id,
      full_name: u.full_name,
      email: u.email,
      role: u.role,
    });
    try {
      const detail = await usersService.getManagerEmployeeDetail(u.id);
      setEmpDetail(detail);
    } catch {
      // keep summary
    } finally {
      setEmpLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#212121]">People Directory</h1>
        <p className="text-sm text-[#757575]">
          Browse Managers, HR, and Employees across the organization.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { value: '', label: 'All' },
            { value: 'MANAGER', label: 'Managers' },
            { value: 'HR', label: 'HR' },
            { value: 'EMPLOYEE', label: 'Employees' },
          ].map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={() => setRoleFilter(t.value)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                roleFilter === t.value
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
            placeholder="Search people..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : error ? (
        <Card className="border-red-200 bg-red-50 text-center py-8">
          <p className="text-sm text-red-700">{error}</p>
        </Card>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No people found"
          description="Try another filter or search term."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((u) => (
            <Card
              key={u.id}
              onClick={u.role === 'EMPLOYEE' ? () => handleOpenUser(u) : undefined}
              className="flex items-center gap-3.5"
            >
              <Avatar src={u.profile_photo} name={u.full_name} size="md" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-[#212121]">{u.full_name}</p>
                <p className="truncate text-xs text-[#757575]">{u.email}</p>
              </div>
              <Badge tone="yellow">{u.role}</Badge>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={!!empDetail}
        onClose={() => setEmpDetail(null)}
        title="Employee Profile"
      >
        {empLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : (
          empDetail && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar src={empDetail.profile_photo} name={empDetail.full_name} size="lg" />
                <div>
                  <h3 className="font-bold text-lg text-[#212121]">{empDetail.full_name}</h3>
                  <p className="text-xs text-[#757575]">{empDetail.designation || empDetail.role}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm pt-2 border-t border-neutral-100">
                <div>
                  <span className="block text-xs text-[#757575]">Email</span>
                  <span className="font-medium break-all">{empDetail.email}</span>
                </div>
                <div>
                  <span className="block text-xs text-[#757575]">Phone</span>
                  <span className="font-medium">{empDetail.phone_number || '—'}</span>
                </div>
                <div>
                  <span className="block text-xs text-[#757575]">Tag Code</span>
                  <span className="font-medium">{empDetail.tag_code || '—'}</span>
                </div>
                <div>
                  <span className="block text-xs text-[#757575]">Date of Birth</span>
                  <span className="font-medium">{formatDate(empDetail.date_of_birth)}</span>
                </div>
              </div>
            </div>
          )
        )}
      </Modal>
    </div>
  );
}

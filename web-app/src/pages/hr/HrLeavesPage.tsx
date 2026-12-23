import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Check, X } from 'lucide-react';
import { leavesService } from '../../services';
import type { LeaveDashboard, LeaveRequest } from '../../types';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Skeleton,
  StatCard,
  StatusBadge,
} from '../../components/ui';
import { useToast } from '../../store/ToastContext';
import { extractApiError, formatDate } from '../../utils/formatters';

export function HrLeavesPage() {
  const { showToast } = useToast();
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [stats, setStats] = useState<LeaveDashboard | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [list, dash] = await Promise.all([
        leavesService.getLeaves(statusFilter || undefined),
        leavesService.getLeaveDashboard(),
      ]);
      setLeaves(list);
      setStats(dash);
    } catch (err) {
      showToast(extractApiError(err, 'Failed to load leave requests.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAction = async (id: number, action: 'approve' | 'reject') => {
    setActingId(id);
    try {
      await leavesService.actionLeave(id, action);
      showToast(`Leave ${action === 'approve' ? 'approved' : 'rejected'} successfully.`, 'success');
      loadData();
    } catch (err) {
      showToast(extractApiError(err, 'Action failed.'), 'error');
    } finally {
      setActingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#212121]">Leave Management</h1>
        <p className="text-sm text-[#757575]">Review and approve or reject employee leave requests.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Pending Requests" value={stats?.pending ?? 0} tone="yellow" />
        <StatCard label="Approved Leaves" value={stats?.approved ?? 0} tone="green" />
        <StatCard label="This Month" value={stats?.this_month ?? 0} tone="blue" />
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { value: '', label: 'All' },
          { value: 'PENDING', label: 'Pending' },
          { value: 'APPROVED', label: 'Approved' },
          { value: 'REJECTED', label: 'Rejected' },
        ].map((tab) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => setStatusFilter(tab.value)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              statusFilter === tab.value
                ? 'bg-[#FFC107] text-[#212121]'
                : 'bg-white border border-neutral-200 text-[#757575] hover:bg-neutral-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : leaves.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-6 w-6" />}
          title="No leave requests"
          description="No leave requests match this filter."
        />
      ) : (
        <div className="space-y-3">
          {leaves.map((l) => (
            <Card key={l.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <Avatar src={l.employee_photo} name={l.employee_name} size="md" />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-[#212121]">{l.employee_name}</h3>
                      <Badge tone="blue">{l.leave_type}</Badge>
                      <StatusBadge status={l.status} />
                    </div>
                    <p className="text-xs font-medium text-[#757575]">
                      {formatDate(l.from_date)} → {formatDate(l.to_date)}
                    </p>
                    <p className="text-sm text-[#212121] pt-1">{l.reason}</p>
                  </div>
                </div>

                {l.status === 'PENDING' && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="success"
                      size="sm"
                      loading={actingId === l.id}
                      onClick={() => handleAction(l.id, 'approve')}
                      icon={<Check className="h-3.5 w-3.5" />}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      loading={actingId === l.id}
                      onClick={() => handleAction(l.id, 'reject')}
                      icon={<X className="h-3.5 w-3.5" />}
                    >
                      Reject
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

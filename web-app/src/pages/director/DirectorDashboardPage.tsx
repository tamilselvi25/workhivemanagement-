import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  Clock,
  FolderKanban,
  Send,
  Users,
  X,
} from 'lucide-react';
import { requestsService, usersService } from '../../services';
import type { DirectorRequestsDashboard, ManagerRequestItem, RoleDashboardResponse } from '../../types';
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  Modal,
  StatCard,
  StatusBadge,
  Textarea,
} from '../../components/ui';
import { useToast } from '../../store/ToastContext';
import { extractApiError, formatDateTime } from '../../utils/formatters';

export function DirectorDashboardPage() {
  const { showToast } = useToast();
  const [summary, setSummary] = useState<RoleDashboardResponse | null>(null);
  const [reqDash, setReqDash] = useState<DirectorRequestsDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedReq, setSelectedReq] = useState<{
    item: ManagerRequestItem;
    action: 'APPROVED' | 'REJECTED';
  } | null>(null);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [uDash, rDash] = await Promise.all([
        usersService.getDashboard(),
        requestsService.getDirectorRequestsDashboard(),
      ]);
      setSummary(uDash);
      setReqDash(rDash);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load director dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleConfirmAction = async () => {
    if (!selectedReq) return;
    setSubmitting(true);
    try {
      await requestsService.directorActionRequest(
        selectedReq.item.id,
        selectedReq.action,
        comment.trim()
      );
      showToast(
        `Request ${selectedReq.action === 'APPROVED' ? 'approved' : 'rejected'} successfully.`,
        'success'
      );
      setSelectedReq(null);
      setComment('');
      loadData();
    } catch (err) {
      showToast(extractApiError(err, 'Failed to process request.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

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
        <p className="text-sm text-red-700 mb-3">{error}</p>
        <Button variant="outline" size="sm" onClick={loadData}>
          Retry
        </Button>
      </Card>
    );
  }

  const approvalRequests = reqDash?.approval_requests || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#212121]">Director Dashboard</h1>
          <p className="text-sm text-[#757575]">
            Company-wide projects, workforce overview, and manager approval requests.
          </p>
        </div>
        <Link to="/director/notifications/send">
          <Button icon={<Send className="h-4 w-4" />}>Send Notification</Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Active Projects"
          value={reqDash?.active_projects ?? 0}
          subtitle={`${summary?.total_projects ?? 0} total projects`}
          tone="yellow"
          icon={<FolderKanban className="h-5 w-5" />}
        />
        <StatCard
          label="Pending Approvals"
          value={reqDash?.pending_approvals ?? 0}
          tone="amber"
          icon={<Clock className="h-5 w-5" />}
        />
        <StatCard
          label="Total Employees"
          value={summary?.total_employees ?? 0}
          tone="blue"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Total Managers"
          value={summary?.total_managers ?? 0}
          tone="green"
          icon={<Users className="h-5 w-5" />}
        />
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-bold text-[#212121]">Approval Requests</h2>

        {approvalRequests.length === 0 ? (
          <EmptyState
            icon={<Check className="h-6 w-6" />}
            title="No pending approval requests"
            description="Requests submitted by managers for budget, timeline, or members will appear here."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {approvalRequests.map((req) => (
              <Card key={req.id} className="flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-[#212121]">{req.title}</h3>
                        {req.is_urgent && (
                          <Badge tone="red">
                            <AlertTriangle className="h-3 w-3" /> Urgent
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs font-medium text-[#FFA000] mt-0.5">
                        Project: {req.project_title}
                      </p>
                    </div>
                    <StatusBadge status={req.request_type} />
                  </div>

                  <p className="text-sm text-[#757575]">{req.subject}</p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500 pt-1">
                    <span>Requested by: <strong className="text-[#212121]">{req.requested_by}</strong></span>
                    {req.count !== null && req.count !== undefined && (
                      <span>
                        {req.request_type === 'BUDGET'
                          ? `Amount: $${req.count.toLocaleString()}`
                          : req.request_type === 'TIME'
                            ? `Extension: ${req.count} week(s)`
                            : `Count: ${req.count}`}
                      </span>
                    )}
                    <span>{formatDateTime(req.created_at)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-100">
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      setSelectedReq({ item: req, action: 'REJECTED' });
                      setComment('');
                    }}
                    icon={<X className="h-3.5 w-3.5" />}
                  >
                    Reject
                  </Button>
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => {
                      setSelectedReq({ item: req, action: 'APPROVED' });
                      setComment('');
                    }}
                    icon={<Check className="h-3.5 w-3.5" />}
                  >
                    Approve
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={!!selectedReq}
        onClose={() => setSelectedReq(null)}
        title={
          selectedReq?.action === 'APPROVED'
            ? `Approve Request: ${selectedReq.item.title}`
            : `Reject Request: ${selectedReq?.item.title || ''}`
        }
      >
        <div className="space-y-4">
          <Textarea
            label="Comment (Optional)"
            rows={3}
            placeholder="Add a note for the manager..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSelectedReq(null)}>
              Cancel
            </Button>
            <Button
              variant={selectedReq?.action === 'APPROVED' ? 'success' : 'danger'}
              loading={submitting}
              onClick={handleConfirmAction}
            >
              Confirm {selectedReq?.action === 'APPROVED' ? 'Approval' : 'Rejection'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

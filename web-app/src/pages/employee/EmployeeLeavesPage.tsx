import React, { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Plus } from 'lucide-react';
import { leavesService } from '../../services';
import type { LeaveRequest, LeaveType } from '../../types';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Select,
  Skeleton,
  StatusBadge,
  Textarea,
} from '../../components/ui';
import { useToast } from '../../store/ToastContext';
import { extractApiError, formatDate } from '../../utils/formatters';

export function EmployeeLeavesPage() {
  const { showToast } = useToast();
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [leaveType, setLeaveType] = useState<LeaveType>('CASUAL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadLeaves = useCallback(async () => {
    setLoading(true);
    try {
      const data = await leavesService.getLeaves();
      setLeaves(data);
    } catch (err) {
      showToast(extractApiError(err, 'Failed to load leave requests.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadLeaves();
  }, [loadLeaves]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromDate || !toDate || !reason.trim()) {
      showToast('Please fill in all fields.', 'error');
      return;
    }
    if (toDate < fromDate) {
      showToast('End date cannot be earlier than start date.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await leavesService.createLeave({
        leave_type: leaveType,
        from_date: fromDate,
        to_date: toDate,
        reason: reason.trim(),
      });
      showToast('Leave request submitted.', 'success');
      setModalOpen(false);
      setFromDate('');
      setToDate('');
      setReason('');
      loadLeaves();
    } catch (err) {
      showToast(extractApiError(err, 'Failed to submit leave request.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#212121]">My Leave Requests</h1>
          <p className="text-sm text-[#757575]">Apply for leave and track approval status.</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => setModalOpen(true)}>
          Apply Leave
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : leaves.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-6 w-6" />}
          title="No leave requests"
          description="You haven't submitted any leave requests yet."
          action={
            <Button size="sm" onClick={() => setModalOpen(true)}>
              Apply Leave
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {leaves.map((l) => (
            <Card key={l.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge tone="blue">{l.leave_type}</Badge>
                    <StatusBadge status={l.status} />
                  </div>
                  <p className="text-xs font-medium text-[#757575]">
                    {formatDate(l.from_date)} → {formatDate(l.to_date)}
                  </p>
                  <p className="text-sm text-[#212121] pt-1">{l.reason}</p>
                </div>
                <span className="text-xs text-neutral-400">Submitted {formatDate(l.created_at)}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Apply for Leave">
        <form onSubmit={handleApply} className="space-y-4">
          <Select
            label="Leave Type"
            value={leaveType}
            onChange={(e) => setLeaveType(e.target.value as LeaveType)}
            options={[
              { value: 'CASUAL', label: 'Casual Leave' },
              { value: 'SICK', label: 'Sick Leave' },
              { value: 'PAID', label: 'Paid Leave' },
            ]}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="From Date"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              required
            />
            <Input
              label="To Date"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              required
            />
          </div>
          <Textarea
            label="Reason"
            rows={3}
            placeholder="Describe the reason for your leave..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Submit Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

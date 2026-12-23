import { useCallback, useEffect, useState } from 'react';
import { CheckSquare } from 'lucide-react';
import { tasksService } from '../../services';
import type { DailyTask, TaskStatus } from '../../types';
import { Card, EmptyState, Select, Skeleton, StatusBadge } from '../../components/ui';
import { useToast } from '../../store/ToastContext';
import { extractApiError } from '../../utils/formatters';

export function ManagerTasksPage() {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await tasksService.getManagerTodayTasks();
      setTasks(data);
    } catch (err) {
      showToast(extractApiError(err, 'Failed to load team tasks.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleStatusChange = async (taskId: number, status: TaskStatus) => {
    setUpdatingId(taskId);
    try {
      await tasksService.managerUpdateTaskStatus(taskId, status);
      showToast('Task status updated.', 'success');
      loadTasks();
    } catch (err) {
      // Note: backend ManagerUpdateTaskStatusAPIView saves task.status before referencing undefined serializer
      showToast(
        extractApiError(err, 'Server returned an error after saving. Refreshing...'),
        'info'
      );
      loadTasks();
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#212121]">Today&apos;s Team Tasks</h1>
        <p className="text-sm text-[#757575]">
          Review daily tasks logged by employees in your teams.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="h-6 w-6" />}
          title="No tasks logged today"
          description="When employees in your teams submit daily tasks, they will appear here."
        />
      ) : (
        <div className="space-y-3">
          {tasks.map((t) => (
            <Card key={t.id}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-[#212121]">{t.task_name}</h3>
                    <StatusBadge status={t.status} />
                  </div>
                  {t.description && (
                    <p className="text-sm text-[#757575]">{t.description}</p>
                  )}
                  <p className="text-xs text-neutral-400">Logged hours: {t.hours}h</p>
                </div>
                <div className="w-44">
                  <Select
                    value={t.status}
                    disabled={updatingId === t.id}
                    onChange={(e) => handleStatusChange(t.id, e.target.value as TaskStatus)}
                    options={[
                      { value: 'PENDING', label: 'Pending' },
                      { value: 'IN_PROGRESS', label: 'In Progress' },
                      { value: 'COMPLETED', label: 'Completed' },
                    ]}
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

import React, { useCallback, useEffect, useState } from 'react';
import { CheckSquare, Save } from 'lucide-react';
import { tasksService } from '../../services';
import type { DailyTask, TaskStatus } from '../../types';
import { Button, Card, Input, Select, Skeleton, StatusBadge, Textarea } from '../../components/ui';
import { useToast } from '../../store/ToastContext';
import { extractApiError } from '../../utils/formatters';

export function EmployeeTasksPage() {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [taskName, setTaskName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('IN_PROGRESS');
  const [hours, setHours] = useState('0');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await tasksService.getTodayTasks();
      setTasks(data);
      if (data[0]) {
        setTaskName(data[0].task_name);
        setDescription(data[0].description || '');
        setStatus(data[0].status);
        setHours(String(data[0].hours ?? '0'));
      }
    } catch (err) {
      showToast(extractApiError(err, 'Failed to load today tasks.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const hasTodayTask = tasks.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskName.trim()) {
      showToast('Task name is required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        task_name: taskName.trim(),
        description: description.trim(),
        status,
        hours: Number(hours) || 0,
      };
      if (hasTodayTask) {
        await tasksService.updateTodayTask(payload);
        showToast("Today's task updated successfully.", 'success');
      } else {
        await tasksService.createTodayTask(payload);
        showToast("Today's task created successfully.", 'success');
      }
      loadTasks();
    } catch (err) {
      showToast(extractApiError(err, 'Failed to save task.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#212121]">My Daily Task</h1>
        <p className="text-sm text-[#757575]">
          Submit or update your daily work report and hours logged for today.
        </p>
      </div>

      {loading ? (
        <Skeleton className="h-72 w-full" />
      ) : (
        <>
          {hasTodayTask && (
            <Card className="bg-[#FFFDE7] border-amber-200">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <CheckSquare className="h-5 w-5 text-[#FFA000]" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-[#757575]">
                      Current Status Today
                    </p>
                    <p className="font-bold text-[#212121]">{tasks[0].task_name}</p>
                  </div>
                </div>
                <StatusBadge status={tasks[0].status} />
              </div>
            </Card>
          )}

          <Card>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Task Name"
                placeholder="e.g. Implement dashboard UI & API integration"
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
                required
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                  options={[
                    { value: 'PENDING', label: 'Pending' },
                    { value: 'IN_PROGRESS', label: 'In Progress' },
                    { value: 'COMPLETED', label: 'Completed' },
                  ]}
                />
                <Input
                  label="Hours Logged"
                  type="number"
                  step="0.5"
                  min="0"
                  max="24"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                />
              </div>

              <Textarea
                label="Work Description / Notes"
                rows={4}
                placeholder="Summarize what you accomplished today..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <div className="flex justify-end">
                <Button type="submit" loading={saving} icon={<Save className="h-4 w-4" />}>
                  {hasTodayTask ? "Update Today's Task" : "Submit Today's Task"}
                </Button>
              </div>
            </form>
          </Card>
        </>
      )}
    </div>
  );
}

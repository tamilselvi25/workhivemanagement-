import React, { useCallback, useEffect, useState } from 'react';
import { CalendarClock, Plus } from 'lucide-react';
import { tasksService } from '../../services';
import type { Reminder } from '../../types';
import { Badge, Button, Card, EmptyState, Input, Modal, Skeleton, Textarea } from '../../components/ui';
import { useToast } from '../../store/ToastContext';
import { extractApiError, formatDateTime } from '../../utils/formatters';

export function EmployeeSchedulePage() {
  const { showToast } = useToast();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [reminderTime, setReminderTime] = useState('');
  const [participants, setParticipants] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const loadReminders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await tasksService.getReminders();
      setReminders(data);
    } catch (err) {
      showToast(extractApiError(err, 'Failed to load reminders.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadReminders();
  }, [loadReminders]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await tasksService.createReminder({
        title: title.trim(),
        reminder_time: reminderTime.trim(),
        participants: participants.trim() || undefined,
        description: description.trim() || undefined,
      });
      showToast('Reminder added.', 'success');
      setModalOpen(false);
      setTitle('');
      setReminderTime('');
      setParticipants('');
      setDescription('');
      loadReminders();
    } catch (err) {
      showToast(extractApiError(err, 'Failed to create reminder.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#212121]">Schedule &amp; Reminders</h1>
          <p className="text-sm text-[#757575]">Manage your daily meetings and personal reminders.</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => setModalOpen(true)}>
          Add Reminder
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : reminders.length === 0 ? (
        <EmptyState
          icon={<CalendarClock className="h-6 w-6" />}
          title="No reminders yet"
          description="Create your first reminder to stay on top of your schedule."
          action={
            <Button size="sm" onClick={() => setModalOpen(true)}>
              Add Reminder
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reminders.map((r) => (
            <Card key={r.id} className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-[#212121]">{r.title}</h3>
                <Badge tone="yellow">{r.reminder_time}</Badge>
              </div>
              {r.description && <p className="text-sm text-[#757575]">{r.description}</p>}
              <div className="flex items-center justify-between text-xs text-neutral-400 pt-1">
                <span>{r.participants ? `With: ${r.participants}` : ''}</span>
                <span>{formatDateTime(r.created_at)}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Reminder">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Title"
            placeholder="e.g. Daily Standup"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Input
            label="Time / Slot"
            placeholder="e.g. 10:00 AM - 10:30 AM"
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
            required
          />
          <Input
            label="Participants / Days (Optional)"
            placeholder="e.g. Mon, Wed, Fri"
            value={participants}
            onChange={(e) => setParticipants(e.target.value)}
          />
          <Textarea
            label="Description (Optional)"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Reminder
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

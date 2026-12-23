import React, { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { notificationsService, usersService } from '../../services';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import type { UserListItem } from '../../types';
import { Button, Card, Input, Select, Textarea } from '../../components/ui';
import { extractApiError } from '../../utils/formatters';

export function SendNotificationPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState<'role' | 'user'>('role');
  const [targetRole, setTargetRole] = useState<'EMPLOYEE' | 'MANAGER' | 'HR'>('EMPLOYEE');
  const [receiverId, setReceiverId] = useState('');
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        if (user?.role === 'DIRECTOR') {
          const list = await usersService.getDirectorUsers();
          setUsers(list);
          if (list[0]) setReceiverId(String(list[0].id));
        } else if (user?.role === 'MANAGER') {
          const list = await usersService.getHREmployees();
          setUsers(list);
          if (list[0]) setReceiverId(String(list[0].id));
        }
      } catch {
        // Optional user list
      }
    })();
  }, [user?.role]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      showToast('Title and message are required.', 'error');
      return;
    }

    setSending(true);
    try {
      const res = await notificationsService.sendNotification(
        mode === 'role'
          ? { title: title.trim(), message: message.trim(), target_role: targetRole }
          : { title: title.trim(), message: message.trim(), receiver: Number(receiverId) }
      );
      showToast(res.message || 'Notification sent successfully.', 'success');
      setTitle('');
      setMessage('');
    } catch (err) {
      showToast(extractApiError(err, 'Failed to send notification.'), 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#212121]">Send Notification</h1>
        <p className="text-sm text-[#757575]">
          Broadcast an announcement by role or send a direct notice to an individual.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode('role')}
              className={`rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
                mode === 'role'
                  ? 'bg-[#FFC107] text-[#212121]'
                  : 'bg-neutral-100 text-[#757575]'
              }`}
            >
              Broadcast to Role
            </button>
            <button
              type="button"
              onClick={() => setMode('user')}
              disabled={users.length === 0}
              className={`rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50 ${
                mode === 'user'
                  ? 'bg-[#FFC107] text-[#212121]'
                  : 'bg-neutral-100 text-[#757575]'
              }`}
            >
              Specific Person
            </button>
          </div>

          {mode === 'role' ? (
            <Select
              label="Target Role"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value as 'EMPLOYEE' | 'MANAGER' | 'HR')}
              options={[
                { value: 'EMPLOYEE', label: 'All Employees' },
                { value: 'MANAGER', label: 'All Managers' },
                { value: 'HR', label: 'All HR Staff' },
              ]}
            />
          ) : (
            <Select
              label="Recipient"
              value={receiverId}
              onChange={(e) => setReceiverId(e.target.value)}
              options={users.map((u) => ({
                value: String(u.id),
                label: `${u.full_name} (${u.role})`,
              }))}
            />
          )}

          <Input
            label="Title"
            placeholder="e.g. Sprint Review at 4 PM"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <Textarea
            label="Message"
            rows={4}
            placeholder="Write your notification message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />

          <div className="flex justify-end">
            <Button type="submit" loading={sending} icon={<Send className="h-4 w-4" />}>
              Send Notification
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { Bell, CheckCheck, Check } from 'lucide-react';
import { notificationsService } from '../../services';
import type { NotificationItem } from '../../types';
import { Button, Card, EmptyState, Skeleton, Badge } from '../../components/ui';
import { useToast } from '../../store/ToastContext';
import { extractApiError, formatDateTime } from '../../utils/formatters';

export function NotificationsPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [markingAll, setMarkingAll] = useState(false);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await notificationsService.getMyNotifications();
      setItems(data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load notifications.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkRead = async (id: number) => {
    try {
      await notificationsService.markRead(id);
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      await notificationsService.markAllRead();
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
      showToast('All notifications marked as read.', 'success');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setMarkingAll(false);
    }
  };

  const unreadCount = items.filter((n) => !n.is_read).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#212121]">Notifications</h1>
          <p className="text-sm text-[#757575]">
            Stay updated with approvals, leave status, and team broadcasts.
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="secondary"
            size="sm"
            loading={markingAll}
            onClick={handleMarkAllRead}
            icon={<CheckCheck className="h-4 w-4" />}
          >
            Mark all as read ({unreadCount})
          </Button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : error ? (
        <Card className="border-red-200 bg-red-50 text-center py-8">
          <p className="text-sm text-red-700 mb-3">{error}</p>
          <Button variant="outline" size="sm" onClick={loadNotifications}>
            Retry
          </Button>
        </Card>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="No notifications yet"
          description="You're all caught up. New updates from your team will appear here."
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card
              key={item.id}
              className={`transition-colors ${
                item.is_read ? 'bg-white' : 'bg-[#FFFDE7] border-amber-300'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-[#212121]">
                      {item.title || 'Notification'}
                    </h3>
                    {!item.is_read && <Badge tone="yellow">Unread</Badge>}
                  </div>
                  <p className="text-sm text-[#757575] whitespace-pre-line">{item.message}</p>
                  <p className="text-xs text-neutral-400 pt-1">{formatDateTime(item.created_at)}</p>
                </div>
                {!item.is_read && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleMarkRead(item.id)}
                    icon={<Check className="h-3.5 w-3.5" />}
                  >
                    Mark read
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

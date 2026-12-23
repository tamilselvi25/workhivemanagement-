export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function getInitials(name?: string | null): string {
  if (!name) return 'WH';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || '')
    .join('');
}

export function extractApiError(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (!err || typeof err !== 'object') return fallback;
  const anyErr = err as {
    response?: {
      data?: Record<string, unknown> | string;
      status?: number;
    };
    message?: string;
  };
  const data = anyErr.response?.data;
  if (typeof data === 'string') return data;
  if (data && typeof data === 'object') {
    if (typeof data.error === 'string') return data.error;
    if (typeof data.detail === 'string') return data.detail;
    if (typeof data.message === 'string') return data.message;
    // DRF field validation errors
    const entries = Object.entries(data);
    if (entries.length > 0) {
      const [field, msgs] = entries[0];
      if (Array.isArray(msgs) && msgs.length > 0) {
        return `${field}: ${String(msgs[0])}`;
      }
      if (typeof msgs === 'string') {
        return `${field}: ${msgs}`;
      }
    }
  }
  return anyErr.message || fallback;
}

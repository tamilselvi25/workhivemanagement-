import React from 'react';

type BadgeTone = 'neutral' | 'yellow' | 'green' | 'red' | 'blue' | 'orange';

const badgeStyles: Record<BadgeTone, string> = {
  neutral: 'bg-neutral-100 text-neutral-700 border-neutral-200',
  yellow: 'bg-[#FFF9C4] text-amber-900 border-amber-300',
  green: 'bg-[#C8E6C9] text-emerald-900 border-emerald-300',
  red: 'bg-red-100 text-red-800 border-red-200',
  blue: 'bg-[#BBDEFB] text-blue-900 border-blue-300',
  orange: 'bg-[#FFCC80] text-orange-950 border-orange-300',
};

export function Badge({
  children,
  tone = 'neutral',
  className = '',
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeStyles[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const s = (status || '').toUpperCase();
  let tone: BadgeTone = 'neutral';
  if (['ACTIVE', 'COMPLETED', 'APPROVED'].includes(s)) tone = 'green';
  else if (['PENDING', 'IN_PROGRESS', 'ON_HOLD'].includes(s)) tone = 'yellow';
  else if (['AT_RISK', 'URGENT', 'REJECTED'].includes(s)) tone = s === 'AT_RISK' ? 'orange' : 'red';
  else if (['DIRECTOR', 'ADMIN'].includes(s)) tone = 'blue';

  return <Badge tone={tone}>{s.replace(/_/g, ' ')}</Badge>;
}

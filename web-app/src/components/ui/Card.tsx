import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export function Card({ children, className = '', onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border border-amber-100/80 bg-white p-5 shadow-xs ${
        onClick ? 'cursor-pointer transition-all hover:border-amber-300 hover:shadow-md' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}

type StatTone = 'yellow' | 'green' | 'pink' | 'blue' | 'amber';

const toneStyles: Record<StatTone, { bg: string; iconBg: string; text: string }> = {
  yellow: { bg: 'bg-[#FFF9C4]/70 border-amber-200', iconBg: 'bg-[#FFC107] text-[#212121]', text: 'text-[#212121]' },
  green: { bg: 'bg-[#C8E6C9]/60 border-emerald-200', iconBg: 'bg-[#4CAF50] text-white', text: 'text-emerald-950' },
  pink: { bg: 'bg-[#F8BBD0]/50 border-pink-200', iconBg: 'bg-pink-500 text-white', text: 'text-pink-950' },
  blue: { bg: 'bg-[#BBDEFB]/60 border-blue-200', iconBg: 'bg-blue-600 text-white', text: 'text-blue-950' },
  amber: { bg: 'bg-[#FFCC80]/50 border-orange-200', iconBg: 'bg-orange-500 text-white', text: 'text-orange-950' },
};

interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  tone?: StatTone;
  onClick?: () => void;
}

export function StatCard({
  label,
  value,
  subtitle,
  icon,
  tone = 'yellow',
  onClick,
}: StatCardProps) {
  const style = toneStyles[tone];
  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border p-5 transition-all ${style.bg} ${
        onClick ? 'cursor-pointer hover:shadow-md hover:-translate-y-0.5' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#757575]">{label}</p>
          <p className={`mt-2 text-2xl font-bold tracking-tight ${style.text}`}>{value}</p>
          {subtitle && <p className="mt-1 text-xs text-[#757575]">{subtitle}</p>}
        </div>
        {icon && (
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.iconBg}`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}

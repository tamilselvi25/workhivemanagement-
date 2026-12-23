import React from 'react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-amber-200 bg-[#FFFDE7]/60 px-6 py-12 text-center">
      {icon && (
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF9C4] text-[#FFA000]">
          {icon}
        </div>
      )}
      <h3 className="text-base font-semibold text-[#212121]">{title}</h3>
      {description && (
        <p className="mt-1 max-w-md text-sm text-[#757575]">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

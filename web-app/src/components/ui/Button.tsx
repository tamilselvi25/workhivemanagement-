import React from 'react';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#FFC107] hover:bg-[#FFA000] text-[#212121] font-semibold shadow-sm border border-[#FFB300]',
  secondary:
    'bg-[#FFF9C4] hover:bg-[#FFF59D] text-[#212121] font-medium border border-amber-200',
  outline:
    'bg-white hover:bg-neutral-50 text-[#212121] font-medium border border-neutral-200',
  ghost: 'bg-transparent hover:bg-neutral-100 text-[#212121] font-medium',
  danger: 'bg-[#F44336] hover:bg-red-600 text-white font-semibold shadow-sm',
  success: 'bg-[#4CAF50] hover:bg-emerald-600 text-white font-semibold shadow-sm',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-4 py-2 text-sm rounded-xl gap-2',
  lg: 'px-5 py-2.5 text-base rounded-xl gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center transition-all duration-150 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin shrink-0" /> : icon}
      {children}
    </button>
  );
}

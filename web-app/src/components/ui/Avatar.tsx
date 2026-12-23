import { resolveMediaUrl } from '../../utils/media';
import { getInitials } from '../../utils/formatters';

interface AvatarProps {
  src?: string | null;
  name?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const sizeMap = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-20 w-20 text-xl',
};

export function Avatar({ src, name, size = 'md' }: AvatarProps) {
  const url = resolveMediaUrl(src);
  if (url) {
    return (
      <img
        src={url}
        alt={name || 'User avatar'}
        loading="lazy"
        className={`${sizeMap[size]} rounded-full object-cover border border-amber-200 bg-[#FFF9C4] shrink-0`}
      />
    );
  }
  return (
    <div
      className={`${sizeMap[size]} flex items-center justify-center rounded-full bg-[#FFC107]/25 text-[#212121] font-bold border border-amber-300 shrink-0`}
    >
      {getInitials(name)}
    </div>
  );
}

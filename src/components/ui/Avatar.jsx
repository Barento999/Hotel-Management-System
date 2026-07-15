import { useState } from 'react';

const sizeMap = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
};

const statusColors = {
  online: 'bg-emerald-500',
  offline: 'bg-slate-400 dark:bg-slate-500',
  away: 'bg-amber-500',
};

const bgColors = [
  'bg-blue-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-red-500',
  'bg-purple-500',
  'bg-cyan-500',
  'bg-pink-500',
  'bg-indigo-500',
];

function getBackgroundColor(name) {
  if (!name) return bgColors[0];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return bgColors[Math.abs(hash) % bgColors.length];
}

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export default function Avatar({
  src,
  alt,
  name,
  fallback,
  size = 'md',
  status,
  className = '',
}) {
  const [imgError, setImgError] = useState(false);
  const showImage = src && !imgError;
  const initials = fallback || getInitials(name);
  const bgColor = getBackgroundColor(name);
  const statusSize = size === 'sm' ? 'w-2.5 h-2.5' : size === 'xl' ? 'w-4 h-4' : 'w-3 h-3';

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      {showImage ? (
        <img
          src={src}
          alt={alt || name || 'Avatar'}
          onError={() => setImgError(true)}
          className={`${sizeMap[size]} rounded-full object-cover ring-2 ring-white dark:ring-slate-800`}
        />
      ) : (
        <div
          className={`
            ${sizeMap[size]} rounded-full
            ${bgColor}
            flex items-center justify-center
            font-medium text-white
            ring-2 ring-white dark:ring-slate-800
          `}
        >
          {initials}
        </div>
      )}
      {status && (
        <span
          className={`
            absolute bottom-0 right-0
            ${statusSize} rounded-full
            ${statusColors[status] || statusColors.offline}
            ring-2 ring-white dark:ring-slate-800
          `}
        />
      )}
    </div>
  );
}

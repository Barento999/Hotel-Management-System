const colorMap = {
  blue: 'bg-blue-600 dark:bg-blue-500',
  emerald: 'bg-emerald-500 dark:bg-emerald-400',
  amber: 'bg-amber-500 dark:bg-amber-400',
  red: 'bg-red-500 dark:bg-red-400',
  purple: 'bg-purple-500 dark:bg-purple-400',
  cyan: 'bg-cyan-500 dark:bg-cyan-400',
};

const bgColorMap = {
  blue: 'bg-blue-100 dark:bg-blue-900/30',
  emerald: 'bg-emerald-100 dark:bg-emerald-900/30',
  amber: 'bg-amber-100 dark:bg-amber-900/30',
  red: 'bg-red-100 dark:bg-red-900/30',
  purple: 'bg-purple-100 dark:bg-purple-900/30',
  cyan: 'bg-cyan-100 dark:bg-cyan-900/30',
};

const sizeMap = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
};

export default function ProgressBar({
  value = 0,
  color = 'blue',
  size = 'md',
  label,
  showValue = false,
  className = '',
}) {
  const clampedValue = Math.max(0, Math.min(100, value));

  return (
    <div className={`w-full ${className}`}>
      {(label || showValue) && (
        <div className="flex items-center justify-between mb-1.5">
          {label && (
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {label}
            </span>
          )}
          {showValue && (
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {Math.round(clampedValue)}%
            </span>
          )}
        </div>
      )}
      <div className={`w-full ${sizeMap[size] || sizeMap.md} rounded-full ${bgColorMap[color] || bgColorMap.blue} overflow-hidden`}>
        <div
          className={`
            h-full rounded-full
            ${colorMap[color] || colorMap.blue}
            animate-progress-fill
            transition-all duration-500 ease-out
          `}
          style={{ width: `${clampedValue}%` }}
        />
      </div>
    </div>
  );
}

export function SkeletonText({ rows = 3, className = '' }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className={`
            h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse
            ${i === rows - 1 ? 'w-3/4' : 'w-full'}
          `}
        />
      ))}
    </div>
  );
}

export function SkeletonCircle({ size = 40, className = '' }) {
  return (
    <div
      className={`bg-slate-200 dark:bg-slate-700 rounded-full animate-pulse ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

export function SkeletonRectangle({ width = '100%', height = 200, className = '' }) {
  return (
    <div
      className={`bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse ${className}`}
      style={{ width, height }}
    />
  );
}

export function SkeletonCard({ className = '' }) {
  return (
    <div className={`bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 space-y-4 ${className}`}>
      <div className="flex items-center gap-4">
        <SkeletonCircle size={48} />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse w-1/3" />
          <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded animate-pulse w-1/2" />
        </div>
      </div>
      <SkeletonText rows={3} />
    </div>
  );
}

export function SkeletonTable({ rows = 5, columns = 4, showHeader = true, className = '' }) {
  return (
    <div className={`bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden ${className}`}>
      {showHeader && (
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex gap-4">
            {Array.from({ length: columns }).map((_, i) => (
              <div
                key={i}
                className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse flex-1"
              />
            ))}
          </div>
        </div>
      )}
      <div className="divide-y divide-slate-200 dark:divide-slate-700">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="px-6 py-4 flex gap-4">
            {Array.from({ length: columns }).map((_, j) => (
              <div
                key={j}
                className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse flex-1"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function LoadingSkeleton({ variant = 'text', count = 1, className = '' }) {
  if (variant === 'card') {
    return (
      <div className={`space-y-4 ${className}`}>
        {Array.from({ length: count }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (variant === 'circle') {
    return (
      <div className={`flex gap-4 ${className}`}>
        {Array.from({ length: count }).map((_, i) => (
          <SkeletonCircle key={i} />
        ))}
      </div>
    );
  }

  if (variant === 'rectangle') {
    return (
      <div className={`space-y-4 ${className}`}>
        {Array.from({ length: count }).map((_, i) => (
          <SkeletonRectangle key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className={className}>
      <SkeletonText rows={count} />
    </div>
  );
}

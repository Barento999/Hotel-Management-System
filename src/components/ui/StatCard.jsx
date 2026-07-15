import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const colorMap = {
  blue: 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
  red: 'bg-alert-50 text-alert-600 dark:bg-alert-900/30 dark:text-alert-400',
  purple: 'bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
  gold: 'bg-gold-50 text-gold-600 dark:bg-gold-900/30 dark:text-gold-400',
};

function useCountUp(end, duration = 1000) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (typeof end !== 'number') {
      setCount(end);
      return;
    }

    let startTime;
    const animate = (currentTime) => {
      if (!startTime) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * end));
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }, [end, duration]);

  return count;
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  color = 'blue',
  trend,
  trendValue,
  detail,
  className = '',
}) {
  const numericValue = typeof value === 'number' ? value : null;
  const displayValue = numericValue !== null ? useCountUp(numericValue) : value;

  return (
    <div
      className={`
        bg-white dark:bg-navy-800
        rounded-xl border border-cream-300 dark:border-navy-700
        p-6 shadow-sm
        transition-all duration-200 hover:shadow-md
        animate-count-up
        ${className}
      `}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-base font-medium text-cream-600 dark:text-navy-300 truncate">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold text-navy-800 dark:text-cream-100">
            {displayValue}
          </p>
          {(trend || trendValue) && (
            <div className="mt-2 flex items-center gap-1">
              {trend === 'up' && (
                <TrendingUp size={14} className="text-emerald-500" />
              )}
              {trend === 'down' && (
                <TrendingDown size={14} className="text-alert-500" />
              )}
              <span
                className={`text-sm font-medium ${
                  trend === 'up'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : trend === 'down'
                    ? 'text-alert-600 dark:text-alert-400'
                    : 'text-cream-600 dark:text-navy-300'
                }`}
              >
                {trendValue}
              </span>
            </div>
          )}
          {detail && (
            <p className="mt-1 text-sm text-cream-500 dark:text-navy-400">
              {detail}
            </p>
          )}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl ${colorMap[color] || colorMap.blue}`}>
            <Icon size={24} />
          </div>
        )}
      </div>
    </div>
  );
}

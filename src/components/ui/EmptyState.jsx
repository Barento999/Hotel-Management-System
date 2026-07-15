import { Search } from 'lucide-react';
import Button from './Button';

export default function EmptyState({
  icon: Icon = Search,
  title = 'No data found',
  description,
  actionLabel,
  onAction,
  className = '',
}) {
  return (
    <div className={`flex flex-col items-center justify-center py-16 px-4 ${className}`}>
      <div className="p-4 rounded-full bg-cream-200 dark:bg-navy-700 mb-4">
        <Icon size={48} className="text-cream-500 dark:text-navy-400" strokeWidth={1.5} />
      </div>
      <h3 className="text-lg font-semibold text-navy-800 dark:text-cream-100 mb-1">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-cream-600 dark:text-navy-300 text-center max-w-sm mb-4">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <Button onClick={onAction} size="sm">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

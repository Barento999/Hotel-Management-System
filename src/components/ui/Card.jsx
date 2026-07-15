import { ChevronRight } from 'lucide-react';

export default function Card({
  header,
  headerTitle,
  headerSubtitle,
  headerActions,
  children,
  footer,
  hoverable = false,
  className = '',
}) {
  return (
    <div
      className={`
        bg-white dark:bg-navy-800
        rounded-xl border border-cream-300 dark:border-navy-700
        shadow-sm
        transition-all duration-200
        ${hoverable ? 'hover:shadow-md hover:border-cream-400 dark:hover:border-navy-600 cursor-pointer' : ''}
        ${className}
      `}
    >
      {(header || headerTitle) && (
        <div className="px-6 py-4 border-b border-cream-300 dark:border-navy-700">
          {header || (
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-navy-800 dark:text-cream-100">
                  {headerTitle}
                </h3>
                {headerSubtitle && (
                  <p className="mt-1 text-sm text-cream-600 dark:text-navy-300">
                    {headerSubtitle}
                  </p>
                )}
              </div>
              {headerActions && (
                <div className="flex items-center gap-2">
                  {headerActions}
                </div>
              )}
            </div>
          )}
        </div>
      )}
      <div className="px-6 py-4">
        {children}
      </div>
      {footer && (
        <div className="px-6 py-4 border-t border-cream-300 dark:border-navy-700 bg-cream-100 dark:bg-navy-800/50 rounded-b-xl">
          {footer}
        </div>
      )}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className = '' }) {
  return (
    <div className={`px-6 py-4 border-b border-cream-300 dark:border-navy-700 ${className}`}>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-navy-800 dark:text-cream-100">{title}</h3>
          {subtitle && (
            <p className="mt-1 text-sm text-cream-600 dark:text-navy-300">{subtitle}</p>
          )}
        </div>
        {action}
      </div>
    </div>
  );
}

export function CardContent({ children, className = '' }) {
  return (
    <div className={`px-6 py-4 ${className}`}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '' }) {
  return (
    <div className={`px-6 py-4 border-t border-cream-300 dark:border-navy-700 bg-cream-100 dark:bg-navy-800/50 rounded-b-xl ${className}`}>
      {children}
    </div>
  );
}

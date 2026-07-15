import { Bell, BellOff, AlertCircle, CheckCircle2, Info } from 'lucide-react';
import Card from '../ui/Card';
import EmptyState from '../ui/EmptyState';

const NOTIFICATION_ICONS = {
  warning: AlertCircle,
  danger: AlertCircle,
  info: Info,
  success: CheckCircle2,
};

const NOTIFICATION_COLORS = {
  warning: 'text-amber-500',
  danger: 'text-red-500',
  info: 'text-blue-500',
  success: 'text-emerald-500',
};

function NotificationItemSkeleton() {
  return (
    <div className="flex items-start gap-3 py-3 animate-pulse">
      <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
        <div className="h-2.5 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
        <div className="h-2.5 bg-slate-200 dark:bg-slate-700 rounded w-1/4" />
      </div>
    </div>
  );
}

export default function NotificationPanel({ notifications, onMarkAsRead, loading }) {
  const unreadCount = notifications?.filter((n) => !n.isRead).length || 0;

  return (
    <Card
      headerTitle="Notifications"
      headerSubtitle={`${unreadCount} unread`}
    >
      {loading ? (
        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {Array.from({ length: 4 }).map((_, i) => (
            <NotificationItemSkeleton key={i} />
          ))}
        </div>
      ) : !notifications || notifications.length === 0 ? (
        <EmptyState
          icon={BellOff}
          title="No notifications"
          description="You're all caught up!"
        />
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {notifications.map((notification) => {
            const Icon = NOTIFICATION_ICONS[notification.type] || Bell;
            const iconColor = NOTIFICATION_COLORS[notification.type] || 'text-slate-400';
            return (
              <div
                key={notification.id}
                className={`flex items-start gap-3 py-3 ${
                  !notification.isRead
                    ? 'bg-blue-50/50 dark:bg-blue-900/10 -mx-6 px-6'
                    : ''
                }`}
              >
                <div className={`flex-shrink-0 mt-0.5 ${iconColor}`}>
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                      {notification.title}
                    </p>
                    {!notification.isRead && (
                      <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                    {notification.message}
                  </p>
                  <div className="flex items-center justify-between mt-1.5">
                    <p className="text-xs text-slate-400 dark:text-slate-500">
                      {notification.createdAt}
                    </p>
                    {!notification.isRead && onMarkAsRead && (
                      <button
                        onClick={() => onMarkAsRead(notification.id)}
                        className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium transition-colors"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

import { Info, ArrowRight, Clock } from 'lucide-react';
import Card from '../ui/Card';
import EmptyState from '../ui/EmptyState';

function ActivityItemSkeleton() {
  return (
    <div className="flex items-start gap-3 py-3 animate-pulse">
      <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
        <div className="h-2.5 bg-slate-200 dark:bg-slate-700 rounded w-1/4" />
      </div>
    </div>
  );
}

export default function ActivityFeed({ activities, loading }) {
  return (
    <Card
      headerTitle="Recent Activity"
      headerSubtitle="Latest hotel operations"
    >
      {loading ? (
        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {Array.from({ length: 5 }).map((_, i) => (
            <ActivityItemSkeleton key={i} />
          ))}
        </div>
      ) : !activities || activities.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No recent activity"
          description="Activity will appear here as operations occur"
        />
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {activities.map((activity) => {
            const Icon = activity.icon || Info;
            return (
              <div
                key={activity.id}
                className="flex items-start gap-3 py-3 group"
              >
                <div className={`w-8 h-8 rounded-full ${activity.color} flex items-center justify-center flex-shrink-0`}>
                  <Icon size={14} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-snug">
                    {activity.description}
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                    {activity.time}
                  </p>
                </div>
                <ArrowRight
                  size={14}
                  className="text-slate-300 dark:text-slate-600 group-hover:text-slate-500 transition-colors mt-1 flex-shrink-0"
                />
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

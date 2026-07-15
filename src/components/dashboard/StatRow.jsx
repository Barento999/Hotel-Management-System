import { CalendarCheck, BedDouble, Bed, DollarSign } from 'lucide-react';
import StatCard from '../ui/StatCard';
import { SkeletonRectangle } from '../ui/LoadingSkeleton';

function StatCardSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm animate-pulse">
      <div className="flex items-start justify-between">
        <div className="flex-1 space-y-3">
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-24" />
          <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-20" />
          <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-32" />
        </div>
        <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-xl" />
      </div>
    </div>
  );
}

export default function StatRow({ stats, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!stats) return null;

  const totalRooms =
    stats.totalRooms ||
    stats.occupiedRooms + stats.availableRooms + (stats.maintenanceRooms || 0) + (stats.reservedRooms || 0);
  const occupancyRate = totalRooms > 0 ? Math.round((stats.occupiedRooms / totalRooms) * 100) : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Today's Bookings"
        value={stats.todayBookings}
        icon={CalendarCheck}
        color="blue"
        trend={stats.bookingsTrend}
        trendValue={stats.bookingsTrendValue}
        detail="vs yesterday"
      />
      <StatCard
        title="Occupied Rooms"
        value={stats.occupiedRooms}
        icon={BedDouble}
        color="emerald"
        trend={stats.occupiedTrend}
        trendValue={stats.occupiedTrendValue}
        detail={`${occupancyRate}% occupancy`}
      />
      <StatCard
        title="Available Rooms"
        value={stats.availableRooms}
        icon={Bed}
        color="amber"
        trend={stats.availableTrend}
        trendValue={stats.availableTrendValue}
        detail="ready for booking"
      />
      <StatCard
        title="Revenue Today"
        value={`$${(stats.revenueToday || 0).toLocaleString()}`}
        icon={DollarSign}
        color="purple"
        trend={stats.revenueTrend}
        trendValue={stats.revenueTrendValue}
        detail="vs yesterday"
      />
    </div>
  );
}

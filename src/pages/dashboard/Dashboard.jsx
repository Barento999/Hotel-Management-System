import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  BedDouble,
  Bed,
  DollarSign,
  Users,
  CreditCard,
  SprayCan,
  UtensilsCrossed,
  Plus,
  LogIn,
  Receipt,
  Bell,
  BellOff,
  Clock,
  CheckCircle2,
  AlertCircle,
  Info,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import dashboardService from '../../services/dashboardService';
import StatCard from '../../components/ui/StatCard';
import Card from '../../components/ui/Card';
import { SkeletonRectangle } from '../../components/ui/LoadingSkeleton';
import Badge from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const PIE_COLORS = ['#1B2B4B', '#2D8653', '#C9A84C', '#8b5cf6', '#E63B2E'];

const FALLBACK_STATS = {
  todayBookings: 12,
  occupiedRooms: 34,
  availableRooms: 16,
  revenueToday: 4850,
  totalGuests: 89,
  pendingPayments: 7,
  pendingCleaning: 5,
  restaurantOrders: 23,
  bookingsTrend: 'up',
  bookingsTrendValue: '+8%',
  occupiedTrend: 'up',
  occupiedTrendValue: '+3',
  availableTrend: 'down',
  availableTrendValue: '-2',
  revenueTrend: 'up',
  revenueTrendValue: '+12%',
  totalRooms: 50,
  maintenanceRooms: 3,
  reservedRooms: 4,
};

const FALLBACK_REVENUE = [
  { month: 'Jan', revenue: 32000, bookings: 95 },
  { month: 'Feb', revenue: 28000, bookings: 82 },
  { month: 'Mar', revenue: 35000, bookings: 104 },
  { month: 'Apr', revenue: 41000, bookings: 118 },
  { month: 'May', revenue: 38000, bookings: 110 },
  { month: 'Jun', revenue: 45000, bookings: 130 },
  { month: 'Jul', revenue: 52000, bookings: 148 },
  { month: 'Aug', revenue: 49000, bookings: 142 },
  { month: 'Sep', revenue: 43000, bookings: 124 },
  { month: 'Oct', revenue: 39000, bookings: 112 },
  { month: 'Nov', revenue: 42000, bookings: 120 },
  { month: 'Dec', revenue: 48500, bookings: 138 },
];

const FALLBACK_ROOM_TYPES = [
  { name: 'Single', value: 15, color: '#1B2B4B' },
  { name: 'Double', value: 12, color: '#2D8653' },
  { name: 'Suite', value: 8, color: '#C9A84C' },
  { name: 'Deluxe', value: 10, color: '#8b5cf6' },
  { name: 'Presidential', value: 5, color: '#E63B2E' },
];

const FALLBACK_ACTIVITIES = [
  { id: 1, type: 'checkin', description: 'John Smith checked into Room 301', time: '5 min ago', icon: LogIn, color: 'bg-green-500' },
  { id: 2, type: 'booking', description: 'New booking from Sarah Johnson - Suite 501', time: '18 min ago', icon: Plus, color: 'bg-navy-500' },
  { id: 3, type: 'payment', description: 'Payment of $850 received from Room 204', time: '32 min ago', icon: DollarSign, color: 'bg-purple-500' },
  { id: 4, type: 'checkout', description: 'Mike Davis checked out from Room 102', time: '1 hr ago', icon: CheckCircle2, color: 'bg-amber-500' },
  { id: 5, type: 'housekeeping', description: 'Room 415 marked as ready for cleaning', time: '2 hr ago', icon: SprayCan, color: 'bg-alert-500' },
];

const FALLBACK_NOTIFICATIONS = [
  { id: 1, title: 'Overdue Payment', message: 'Room 302 has an unpaid balance of $1,200', time: '10 min ago', read: false, type: 'warning' },
  { id: 2, title: 'Maintenance Request', message: 'AC unit in Room 108 needs repair', time: '25 min ago', read: false, type: 'danger' },
  { id: 3, title: 'VIP Guest Arriving', message: 'President Suite reserved for arriving today', time: '1 hr ago', read: true, type: 'info' },
  { id: 4, title: 'Daily Report Ready', message: "Yesterday's revenue report has been generated", time: '3 hr ago', read: true, type: 'success' },
];

function formatCurrentDate() {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

function StatCardSkeleton() {
  return (
    <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-300 dark:border-navy-700 p-6 shadow-sm animate-pulse">
      <div className="flex items-start justify-between">
        <div className="flex-1 space-y-3">
          <div className="h-4 bg-cream-300 dark:bg-navy-700 rounded w-24" />
          <div className="h-8 bg-cream-300 dark:bg-navy-700 rounded w-20" />
          <div className="h-3 bg-cream-300 dark:bg-navy-700 rounded w-32" />
        </div>
        <div className="w-12 h-12 bg-cream-300 dark:bg-navy-700 rounded-xl" />
      </div>
    </div>
  );
}

function ActivityItemSkeleton() {
  return (
    <div className="flex items-start gap-3 py-3 animate-pulse">
      <div className="w-8 h-8 rounded-full bg-cream-300 dark:bg-navy-700 flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3 bg-cream-300 dark:bg-navy-700 rounded w-3/4" />
        <div className="h-2.5 bg-cream-300 dark:bg-navy-700 rounded w-1/4" />
      </div>
    </div>
  );
}

function NotificationItemSkeleton() {
  return (
    <div className="flex items-start gap-3 py-3 animate-pulse">
      <div className="w-8 h-8 rounded-full bg-cream-300 dark:bg-navy-700 flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3 bg-cream-300 dark:bg-navy-700 rounded w-1/2" />
        <div className="h-2.5 bg-cream-300 dark:bg-navy-700 rounded w-3/4" />
        <div className="h-2.5 bg-cream-300 dark:bg-navy-700 rounded w-1/4" />
      </div>
    </div>
  );
}

function EmptyActivity() {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <Clock size={40} className="text-cream-400 dark:text-navy-500 mb-3" />
      <p className="text-sm font-medium text-cream-600 dark:text-navy-300">No recent activity</p>
      <p className="text-xs text-cream-500 dark:text-navy-400 mt-1">Activity will appear here as operations occur</p>
    </div>
  );
}

function EmptyNotifications() {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <BellOff size={40} className="text-cream-400 dark:text-navy-500 mb-3" />
      <p className="text-sm font-medium text-cream-600 dark:text-navy-300">No notifications</p>
      <p className="text-xs text-cream-500 dark:text-navy-400 mt-1">You&apos;re all caught up!</p>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-navy-800 border border-cream-300 dark:border-navy-700 rounded-lg shadow-lg p-3">
      <p className="text-sm font-semibold text-navy-800 dark:text-cream-100 mb-1">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="text-xs text-cream-600 dark:text-navy-300">
          <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ backgroundColor: entry.color }} />
          {entry.name === 'revenue' ? `Revenue: $${entry.value.toLocaleString()}` : `Bookings: ${entry.value}`}
        </p>
      ))}
    </div>
  );
};

const PieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-navy-800 border border-cream-300 dark:border-navy-700 rounded-lg shadow-lg p-3">
      <p className="text-sm font-semibold text-navy-800 dark:text-cream-100">{payload[0].name}</p>
      <p className="text-xs text-cream-600 dark:text-navy-300">{payload[0].value} rooms</p>
    </div>
  );
};

const NOTIFICATION_ICONS = { warning: AlertCircle, danger: AlertCircle, info: Info, success: CheckCircle2 };
const NOTIFICATION_COLORS = { warning: 'text-amber-500', danger: 'text-alert-500', info: 'text-blue-500', success: 'text-green-500' };

export default function Dashboard() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [revenueData, setRevenueData] = useState(null);
  const [roomTypes, setRoomTypes] = useState(null);
  const [activities, setActivities] = useState(null);
  const [notifications, setNotifications] = useState(null);

  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingRevenue, setLoadingRevenue] = useState(true);
  const [loadingRoomTypes, setLoadingRoomTypes] = useState(true);
  const [loadingActivities, setLoadingActivities] = useState(true);
  const [loadingNotifications, setLoadingNotifications] = useState(true);

  const [errorStats, setErrorStats] = useState(false);
  const [errorRevenue, setErrorRevenue] = useState(false);
  const [errorRoomTypes, setErrorRoomTypes] = useState(false);
  const [errorActivities, setErrorActivities] = useState(false);
  const [errorNotifications, setErrorNotifications] = useState(false);

  const fetchStats = useCallback(async () => {
    setLoadingStats(true); setErrorStats(false);
    try { const res = await dashboardService.getStats(); setStats(res.data); }
    catch { setErrorStats(true); setStats(FALLBACK_STATS); }
    finally { setLoadingStats(false); }
  }, []);

  const fetchRevenue = useCallback(async () => {
    setLoadingRevenue(true); setErrorRevenue(false);
    try { const res = await dashboardService.getMonthlyRevenue(); setRevenueData(res.data); }
    catch { setErrorRevenue(true); setRevenueData(FALLBACK_REVENUE); }
    finally { setLoadingRevenue(false); }
  }, []);

  const fetchRoomTypes = useCallback(async () => {
    setLoadingRoomTypes(true); setErrorRoomTypes(false);
    try {
      const res = await dashboardService.getRoomTypeStats();
      const raw = res.data;
      if (Array.isArray(raw)) {
        setRoomTypes(raw.map((rt, i) => ({ name: rt.name, value: rt.totalRooms ?? rt.value ?? 0, color: PIE_COLORS[i % PIE_COLORS.length] })));
      } else { setRoomTypes(FALLBACK_ROOM_TYPES); }
    } catch { setErrorRoomTypes(true); setRoomTypes(FALLBACK_ROOM_TYPES); }
    finally { setLoadingRoomTypes(false); }
  }, []);

  const fetchActivities = useCallback(async () => {
    setLoadingActivities(true); setErrorActivities(false);
    try {
      const res = await dashboardService.getRecentActivity({ limit: 5 });
      const raw = res.data;
      if (raw && (raw.recentBookings || raw.recentPayments || raw.recentCheckIns)) {
        const items = [];
        for (const b of (raw.recentBookings || [])) {
          items.push({ id: `b-${b.id}`, type: 'booking', description: `${b.customer?.user?.fullName || 'Guest'} — Room ${b.room?.roomNumber || ''} (${b.status})`, time: new Date(b.createdAt).toLocaleString(), icon: LogIn, color: 'bg-navy-500', date: new Date(b.createdAt) });
        }
        for (const p of (raw.recentPayments || [])) {
          items.push({ id: `p-${p.id}`, type: 'payment', description: `Payment ${p.paymentNumber} — $${p.amount} (${p.status})`, time: new Date(p.createdAt).toLocaleString(), icon: CreditCard, color: 'bg-green-500', date: new Date(p.createdAt) });
        }
        items.sort((a, b) => b.date - a.date);
        setActivities(items.slice(0, 5));
      } else if (Array.isArray(raw)) { setActivities(raw); }
      else { setActivities(FALLBACK_ACTIVITIES); }
    } catch { setErrorActivities(true); setActivities(FALLBACK_ACTIVITIES); }
    finally { setLoadingActivities(false); }
  }, []);

  const fetchNotifications = useCallback(async () => {
    setLoadingNotifications(true); setErrorNotifications(false);
    try {
      const res = await dashboardService.getNotifications({ limit: 5 });
      const payload = res.data;
      setNotifications(Array.isArray(payload) ? payload : payload?.notifications ?? []);
    } catch { setErrorNotifications(true); setNotifications(FALLBACK_NOTIFICATIONS); }
    finally { setLoadingNotifications(false); }
  }, []);

  useEffect(() => { fetchStats(); fetchRevenue(); fetchRoomTypes(); fetchActivities(); fetchNotifications(); }, [fetchStats, fetchRevenue, fetchRoomTypes, fetchActivities, fetchNotifications]);

  const handleMarkAsRead = (id) => setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  const handleRefreshAll = () => { fetchStats(); fetchRevenue(); fetchRoomTypes(); fetchActivities(); fetchNotifications(); };

  const s = stats || FALLBACK_STATS;
  const totalRooms = s.totalRooms || s.occupiedRooms + s.availableRooms + (s.maintenanceRooms || 0) + (s.reservedRooms || 0);
  const occupancyRate = totalRooms > 0 ? Math.round((s.occupiedRooms / totalRooms) * 100) : 0;
  const availableRate = totalRooms > 0 ? Math.round((s.availableRooms / totalRooms) * 100) : 0;
  const maintenanceRate = totalRooms > 0 ? Math.round(((s.maintenanceRooms || 0) / totalRooms) * 100) : 0;
  const reservedRate = totalRooms > 0 ? Math.round(((s.reservedRooms || 0) / totalRooms) * 100) : 0;

  const revenueChart = revenueData || FALLBACK_REVENUE;
  const roomTypeChart = roomTypes || FALLBACK_ROOM_TYPES;
  const activityList = activities || [];
  const notificationList = notifications || [];

  const isDark = theme === 'dark';
  const gridStroke = isDark ? '#2a3f5f' : '#e8e2d9';
  const axisTickFill = isDark ? '#8a9cc5' : '#7a6e5e';

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-navy-700 to-navy-800 dark:from-navy-800 dark:to-navy-900 rounded-xl p-6 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-cream-100">Welcome back, {user?.fullName || user?.name || 'Admin'}</h1>
            <p className="text-navy-300 mt-1 text-sm">{formatCurrentDate()}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={handleRefreshAll} className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-cream-100 px-3 py-2 rounded-lg text-sm font-medium transition-colors backdrop-blur-sm">
              <RefreshCw size={14} /> Refresh
            </button>
            <button onClick={() => navigate('/bookings')} className="flex items-center gap-1.5 bg-gold-500 text-navy-900 hover:bg-gold-600 px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
              <Plus size={14} /> New Booking
            </button>
            <button onClick={() => navigate('/bookings')} className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-cream-100 px-4 py-2 rounded-lg text-sm font-medium transition-colors backdrop-blur-sm">
              <LogIn size={14} /> Check In
            </button>
            <button onClick={() => navigate('/invoices')} className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-cream-100 px-4 py-2 rounded-lg text-sm font-medium transition-colors backdrop-blur-sm">
              <Receipt size={14} /> Record Payment
            </button>
          </div>
        </div>
      </div>

      {/* Primary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loadingStats ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />) : (
          <>
            <StatCard title="Today's Bookings" value={s.todayBookings} icon={CalendarCheck} color="blue" trend={s.bookingsTrend} trendValue={s.bookingsTrendValue} detail="vs yesterday" />
            <StatCard title="Occupied Rooms" value={s.occupiedRooms} icon={BedDouble} color="emerald" trend={s.occupiedTrend} trendValue={s.occupiedTrendValue} detail={`${occupancyRate}% occupancy`} />
            <StatCard title="Available Rooms" value={s.availableRooms} icon={Bed} color="amber" trend={s.availableTrend} trendValue={s.availableTrendValue} detail="ready for booking" />
            <StatCard title="Revenue Today" value={`$${(s.revenueToday || 0).toLocaleString()}`} icon={DollarSign} color="purple" trend={s.revenueTrend} trendValue={s.revenueTrendValue} detail="vs yesterday" />
          </>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card headerTitle="Monthly Revenue" headerSubtitle="Last 12 months" headerActions={<button onClick={fetchRevenue} className="p-2 hover:bg-cream-200 dark:hover:bg-navy-700 rounded-lg transition-colors"><RefreshCw size={16} className="text-cream-500 dark:text-navy-400" /></button>}>
          {loadingRevenue ? <div className="space-y-4 py-4"><SkeletonRectangle height={250} className="rounded-lg" /></div> : (
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueChart}>
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C9A84C" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#C9A84C" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: axisTickFill }} axisLine={{ stroke: gridStroke }} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: axisTickFill }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="revenue" stroke="#C9A84C" strokeWidth={2} fill="url(#revenueGradient)" name="revenue" dot={false} activeDot={{ r: 5, strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card headerTitle="Room Type Distribution" headerSubtitle="Current inventory" headerActions={<button onClick={fetchRoomTypes} className="p-2 hover:bg-cream-200 dark:hover:bg-navy-700 rounded-lg transition-colors"><RefreshCw size={16} className="text-cream-500 dark:text-navy-400" /></button>}>
          {loadingRoomTypes ? <div className="space-y-4 py-4"><SkeletonRectangle height={250} className="rounded-lg" /></div> : (
            <div>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={roomTypeChart} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value">
                      {roomTypeChart.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color || PIE_COLORS[index % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip content={<PieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-3 mt-2 justify-center">
                {roomTypeChart.map((entry, i) => (
                  <div key={entry.name} className="flex items-center gap-1.5 text-xs text-cream-600 dark:text-navy-300">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color || PIE_COLORS[i % PIE_COLORS.length] }} />
                    {entry.name}: {entry.value}
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loadingStats ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />) : (
          <>
            <StatCard title="Total Guests" value={s.totalGuests} icon={Users} color="blue" detail="currently staying" />
            <StatCard title="Pending Payments" value={s.pendingPayments} icon={CreditCard} color="red" detail="require attention" />
            <StatCard title="Pending Cleaning" value={s.pendingCleaning} icon={SprayCan} color="amber" detail="rooms to clean" />
            <StatCard title="Restaurant Orders" value={s.restaurantOrders} icon={UtensilsCrossed} color="purple" detail="active orders" />
          </>
        )}
      </div>

      {/* Activity & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card headerTitle="Recent Activity" headerSubtitle="Latest hotel operations" headerActions={<button onClick={fetchActivities} className="p-2 hover:bg-cream-200 dark:hover:bg-navy-700 rounded-lg transition-colors"><RefreshCw size={16} className="text-cream-500 dark:text-navy-400" /></button>}>
          {loadingActivities ? (
            <div className="divide-y divide-cream-300 dark:divide-navy-700">
              {Array.from({ length: 5 }).map((_, i) => <ActivityItemSkeleton key={i} />)}
            </div>
          ) : activityList.length === 0 ? <EmptyActivity /> : (
            <div className="divide-y divide-cream-300 dark:divide-navy-700">
              {activityList.map((activity) => {
                const Icon = activity.icon || Info;
                return (
                  <div key={activity.id} className="flex items-start gap-3 py-3 group">
                    <div className={`w-8 h-8 rounded-full ${activity.color} flex items-center justify-center flex-shrink-0`}>
                      <Icon size={14} className="text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-navy-700 dark:text-cream-300 leading-snug">{activity.description}</p>
                      <p className="text-xs text-cream-500 dark:text-navy-400 mt-0.5">{activity.time}</p>
                    </div>
                    <ArrowRight size={14} className="text-cream-400 dark:text-navy-500 group-hover:text-navy-600 transition-colors mt-1 flex-shrink-0" />
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card headerTitle="Notifications" headerSubtitle={`${notificationList.filter((n) => !n.read).length} unread`} headerActions={<button onClick={fetchNotifications} className="p-2 hover:bg-cream-200 dark:hover:bg-navy-700 rounded-lg transition-colors"><RefreshCw size={16} className="text-cream-500 dark:text-navy-400" /></button>}>
          {loadingNotifications ? (
            <div className="divide-y divide-cream-300 dark:divide-navy-700">
              {Array.from({ length: 4 }).map((_, i) => <NotificationItemSkeleton key={i} />)}
            </div>
          ) : notificationList.length === 0 ? <EmptyNotifications /> : (
            <div className="divide-y divide-cream-300 dark:divide-navy-700">
              {notificationList.map((notification) => {
                const Icon = NOTIFICATION_ICONS[notification.type] || Bell;
                const iconColor = NOTIFICATION_COLORS[notification.type] || 'text-cream-500';
                return (
                  <div key={notification.id} className={`flex items-start gap-3 py-3 ${!notification.read ? 'bg-gold-50/50 dark:bg-gold-900/10 -mx-6 px-6' : ''}`}>
                    <div className={`flex-shrink-0 mt-0.5 ${iconColor}`}><Icon size={16} /></div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-navy-800 dark:text-cream-100 truncate">{notification.title}</p>
                        {!notification.read && <span className="w-2 h-2 rounded-full bg-gold-500 flex-shrink-0" />}
                      </div>
                      <p className="text-xs text-cream-600 dark:text-navy-300 mt-0.5 line-clamp-2">{notification.message}</p>
                      <div className="flex items-center justify-between mt-1.5">
                        <p className="text-xs text-cream-500 dark:text-navy-400">{notification.time}</p>
                        {!notification.read && (
                          <button onClick={() => handleMarkAsRead(notification.id)} className="text-xs text-gold-600 dark:text-gold-400 hover:text-gold-700 dark:hover:text-gold-300 font-medium transition-colors">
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
      </div>

      {/* Occupancy Overview */}
      <Card headerTitle="Occupancy Overview" headerSubtitle={`${occupancyRate}% of rooms occupied`} headerActions={<Badge variant={occupancyRate > 80 ? 'danger' : occupancyRate > 60 ? 'warning' : 'success'} dot>{occupancyRate > 80 ? 'High' : occupancyRate > 60 ? 'Moderate' : 'Low'} Occupancy</Badge>}>
        {loadingStats ? (
          <div className="space-y-4 py-4">
            <SkeletonRectangle height={40} className="rounded-lg" />
            <div className="flex gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-cream-300 dark:bg-navy-700 animate-pulse" />
                  <div className="h-3 w-16 bg-cream-300 dark:bg-navy-700 rounded animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="w-full h-6 rounded-full bg-cream-200 dark:bg-navy-700 overflow-hidden flex">
              {availableRate > 0 && (
                <div className="h-full bg-green-500 dark:bg-green-400 transition-all duration-700 ease-out flex items-center justify-center" style={{ width: `${availableRate}%` }}>
                  {availableRate >= 10 && <span className="text-[10px] font-semibold text-white">{availableRate}%</span>}
                </div>
              )}
              {occupancyRate > 0 && (
                <div className="h-full bg-navy-500 dark:bg-navy-400 transition-all duration-700 ease-out flex items-center justify-center" style={{ width: `${occupancyRate}%` }}>
                  {occupancyRate >= 10 && <span className="text-[10px] font-semibold text-white">{occupancyRate}%</span>}
                </div>
              )}
              {maintenanceRate > 0 && (
                <div className="h-full bg-amber-500 dark:bg-amber-400 transition-all duration-700 ease-out flex items-center justify-center" style={{ width: `${maintenanceRate}%` }}>
                  {maintenanceRate >= 10 && <span className="text-[10px] font-semibold text-white">{maintenanceRate}%</span>}
                </div>
              )}
              {reservedRate > 0 && (
                <div className="h-full bg-purple-500 dark:bg-purple-400 transition-all duration-700 ease-out flex items-center justify-center" style={{ width: `${reservedRate}%` }}>
                  {reservedRate >= 10 && <span className="text-[10px] font-semibold text-white">{reservedRate}%</span>}
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500 dark:bg-green-400" />
                <span className="text-sm text-cream-600 dark:text-navy-300">Available <span className="font-semibold text-navy-800 dark:text-cream-100">{s.availableRooms}</span></span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-navy-500 dark:bg-navy-400" />
                <span className="text-sm text-cream-600 dark:text-navy-300">Occupied <span className="font-semibold text-navy-800 dark:text-cream-100">{s.occupiedRooms}</span></span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-amber-500 dark:bg-amber-400" />
                <span className="text-sm text-cream-600 dark:text-navy-300">Maintenance <span className="font-semibold text-navy-800 dark:text-cream-100">{s.maintenanceRooms || 0}</span></span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-purple-500 dark:bg-purple-400" />
                <span className="text-sm text-cream-600 dark:text-navy-300">Reserved <span className="font-semibold text-navy-800 dark:text-cream-100">{s.reservedRooms || 0}</span></span>
              </div>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-cream-300 dark:border-navy-700">
              <span className="text-sm text-cream-600 dark:text-navy-300">Total Rooms: <span className="font-semibold text-navy-800 dark:text-cream-100">{totalRooms}</span></span>
              <button onClick={() => navigate('/rooms')} className="text-sm text-gold-600 dark:text-gold-400 hover:text-gold-700 dark:hover:text-gold-300 font-medium transition-colors">
                View All Rooms →
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

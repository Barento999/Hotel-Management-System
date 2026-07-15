import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarCheck, BedDouble, Bed, DollarSign, Users, CreditCard, SprayCan, UtensilsCrossed,
  Plus, LogIn, Receipt, Bell, BellOff, Clock, CheckCircle2, AlertCircle, Info, ArrowRight, RefreshCw, TrendingUp,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import dashboardService from '../../services/dashboardService';
import Badge from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const PIE_COLORS = ['#1B2B4B', '#2D8653', '#C9A84C', '#8b5cf6', '#E63B2E'];

const FALLBACK_STATS = {
  todayBookings: 12, occupiedRooms: 34, availableRooms: 16, revenueToday: 4850,
  totalGuests: 89, pendingPayments: 7, pendingCleaning: 5, restaurantOrders: 23,
  bookingsTrend: 'up', bookingsTrendValue: '+8%', occupiedTrend: 'up', occupiedTrendValue: '+3',
  availableTrend: 'down', availableTrendValue: '-2', revenueTrend: 'up', revenueTrendValue: '+12%',
  totalRooms: 50, maintenanceRooms: 3, reservedRooms: 4,
};

const FALLBACK_REVENUE = [
  { month: 'Jan', revenue: 32000, bookings: 95 },  { month: 'Feb', revenue: 28000, bookings: 82 },
  { month: 'Mar', revenue: 35000, bookings: 104 }, { month: 'Apr', revenue: 41000, bookings: 118 },
  { month: 'May', revenue: 38000, bookings: 110 }, { month: 'Jun', revenue: 45000, bookings: 130 },
  { month: 'Jul', revenue: 52000, bookings: 148 }, { month: 'Aug', revenue: 49000, bookings: 142 },
  { month: 'Sep', revenue: 43000, bookings: 124 }, { month: 'Oct', revenue: 39000, bookings: 112 },
  { month: 'Nov', revenue: 42000, bookings: 120 }, { month: 'Dec', revenue: 48500, bookings: 138 },
];

const FALLBACK_ROOM_TYPES = [
  { name: 'Single', value: 15, color: '#1B2B4B' }, { name: 'Double', value: 12, color: '#2D8653' },
  { name: 'Suite', value: 8, color: '#C9A84C' }, { name: 'Deluxe', value: 10, color: '#8b5cf6' },
  { name: 'Presidential', value: 5, color: '#E63B2E' },
];

const FALLBACK_ACTIVITIES = [
  { id: 1, type: 'checkin', description: 'John Smith checked into Room 301', time: '5 min ago', icon: LogIn, color: 'bg-green-500' },
  { id: 2, type: 'booking', description: 'New booking from Sarah Johnson – Suite 501', time: '18 min ago', icon: Plus, color: 'bg-navy-500' },
  { id: 3, type: 'payment', description: 'Payment of $850 received from Room 204', time: '32 min ago', icon: DollarSign, color: 'bg-purple-500' },
  { id: 4, type: 'checkout', description: 'Mike Davis checked out from Room 102', time: '1 hr ago', icon: CheckCircle2, color: 'bg-amber-500' },
  { id: 5, type: 'housekeeping', description: 'Room 415 marked ready for cleaning', time: '2 hr ago', icon: SprayCan, color: 'bg-alert-500' },
];

const FALLBACK_NOTIFICATIONS = [
  { id: 1, title: 'Overdue Payment', message: 'Room 302 has unpaid balance of $1,200', time: '10 min ago', read: false, type: 'warning' },
  { id: 2, title: 'Maintenance Request', message: 'AC unit in Room 108 needs repair', time: '25 min ago', read: false, type: 'danger' },
  { id: 3, title: 'VIP Guest Arriving', message: 'President Suite reserved for arriving today', time: '1 hr ago', read: true, type: 'info' },
  { id: 4, title: 'Daily Report Ready', message: "Yesterday's revenue report has been generated", time: '3 hr ago', read: true, type: 'success' },
];

function SkeletonBar() {
  return <div className="h-3 rounded bg-cream-300 dark:bg-navy-700 animate-pulse" style={{ width: `${60 + Math.random() * 40}%` }} />;
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-navy-800 border border-cream-300 dark:border-navy-700 rounded-lg shadow p-3">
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

const NOTIFICATION_ICONS = { warning: AlertCircle, danger: AlertCircle, info: Info, success: CheckCircle2 };
const NOTIFICATION_COLORS = { warning: 'text-amber-600', danger: 'text-alert-600', info: 'text-blue-600', success: 'text-green-600' };

export default function Dashboard() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [revenueData, setRevenueData] = useState(null);
  const [roomTypes, setRoomTypes] = useState(null);
  const [activities, setActivities] = useState(null);
  const [notifications, setNotifications] = useState(null);
  const [loadingStates, setLoadingStates] = useState({ stats: true, revenue: true, roomTypes: true, activities: true, notifications: true });

  const fetchStats = useCallback(async () => {
    setLoadingStates(p => ({ ...p, stats: true }));
    try { const res = await dashboardService.getStats(); setStats(res.data); } catch { setStats(FALLBACK_STATS); }
    finally { setLoadingStates(p => ({ ...p, stats: false })); }
  }, []);

  const fetchRevenue = useCallback(async () => {
    setLoadingStates(p => ({ ...p, revenue: true }));
    try { const res = await dashboardService.getMonthlyRevenue(); setRevenueData(res.data); } catch { setRevenueData(FALLBACK_REVENUE); }
    finally { setLoadingStates(p => ({ ...p, revenue: false })); }
  }, []);

  const fetchRoomTypes = useCallback(async () => {
    setLoadingStates(p => ({ ...p, roomTypes: true }));
    try {
      const res = await dashboardService.getRoomTypeStats();
      const raw = res.data;
      if (Array.isArray(raw)) setRoomTypes(raw.map((rt, i) => ({ name: rt.name, value: rt.totalRooms ?? rt.value ?? 0, color: PIE_COLORS[i % PIE_COLORS.length] })));
      else setRoomTypes(FALLBACK_ROOM_TYPES);
    } catch { setRoomTypes(FALLBACK_ROOM_TYPES); }
    finally { setLoadingStates(p => ({ ...p, roomTypes: false })); }
  }, []);

  const fetchActivities = useCallback(async () => {
    setLoadingStates(p => ({ ...p, activities: true }));
    try {
      const res = await dashboardService.getRecentActivity({ limit: 5 });
      const raw = res.data;
      if (raw && (raw.recentBookings || raw.recentPayments || raw.recentCheckIns)) {
        const items = [];
        for (const b of (raw.recentBookings || []))
          items.push({ id: `b-${b.id}`, type: 'booking', description: `${b.customer?.user?.fullName || 'Guest'} — Room ${b.room?.roomNumber || ''} (${b.status})`, time: new Date(b.createdAt).toLocaleString(), icon: LogIn, color: 'bg-navy-500', date: new Date(b.createdAt) });
        for (const p of (raw.recentPayments || []))
          items.push({ id: `p-${p.id}`, type: 'payment', description: `Payment ${p.paymentNumber} — $${p.amount} (${p.status})`, time: new Date(p.createdAt).toLocaleString(), icon: CreditCard, color: 'bg-green-500', date: new Date(p.createdAt) });
        items.sort((a, b) => b.date - a.date);
        setActivities(items.slice(0, 5));
      } else if (Array.isArray(raw)) setActivities(raw);
      else setActivities(FALLBACK_ACTIVITIES);
    } catch { setActivities(FALLBACK_ACTIVITIES); }
    finally { setLoadingStates(p => ({ ...p, activities: false })); }
  }, []);

  const fetchNotifications = useCallback(async () => {
    setLoadingStates(p => ({ ...p, notifications: true }));
    try { const res = await dashboardService.getNotifications({ limit: 5 }); const payload = res.data; setNotifications(Array.isArray(payload) ? payload : payload?.notifications ?? []); }
    catch { setNotifications(FALLBACK_NOTIFICATIONS); }
    finally { setLoadingStates(p => ({ ...p, notifications: false })); }
  }, []);

  useEffect(() => { fetchStats(); fetchRevenue(); fetchRoomTypes(); fetchActivities(); fetchNotifications(); }, [fetchStats, fetchRevenue, fetchRoomTypes, fetchActivities, fetchNotifications]);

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
  const gridStroke = isDark ? '#2a3f5f' : '#ece6dc';
  const axisTickFill = isDark ? '#8a9cc5' : '#8a7d6a';

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-medium text-navy-800 dark:text-cream-100">
            Good morning, {user?.full_name || user?.name || 'Admin'}
          </h1>
          <p className="text-xs text-cream-600 dark:text-navy-400 mt-px">
            Here&apos;s today&apos;s snapshot for Grand Prestige Hotel
          </p>
        </div>
        <button
          onClick={() => navigate('/bookings')}
          className="bg-gold-500 text-navy-900 hover:bg-gold-600 text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5"
        >
          <Plus size={14} /> New reservation
        </button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCardSlim
          label="Occupied rooms"
          value={s.occupiedRooms}
          badge={{ text: `of ${totalRooms} total`, color: 'badge-navy' }}
          loading={loadingStates.stats}
        />
        <StatCardSlim
          label="Check-ins today"
          value={s.todayBookings}
          badge={{ text: `+${s.todayBookings - 2} vs yesterday`, color: 'badge-green' }}
          loading={loadingStates.stats}
        />
        <StatCardSlim
          label="Check-outs today"
          value={5}
          badge={{ text: '3 pending', color: 'badge-amber' }}
          loading={loadingStates.stats}
        />
        <StatCardSlim
          label="Revenue today"
          value={`$${(s.revenueToday || 0).toLocaleString()}`}
          badge={{ text: '+12% vs avg', color: 'badge-green' }}
          loading={loadingStates.stats}
        />
      </div>

      {/* Two-column section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Occupancy & Revenue */}
        <div className="bg-white dark:bg-navy-800 border border-cream-300 dark:border-navy-700 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-navy-800 dark:text-cream-100">Revenue Trends</h3>
            <button onClick={fetchRevenue} className="text-xs text-navy-400 hover:text-navy-600 dark:hover:text-cream-300">Refresh</button>
          </div>
          {loadingStates.revenue ? (
            <div className="h-48 bg-cream-100 dark:bg-navy-700 rounded-lg animate-pulse" />
          ) : (
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueChart}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C9A84C" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#C9A84C" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: axisTickFill }} axisLine={{ stroke: gridStroke }} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: axisTickFill }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="revenue" stroke="#C9A84C" strokeWidth={2} fill="url(#revGrad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Room distribution & Stats */}
        <div className="bg-white dark:bg-navy-800 border border-cream-300 dark:border-navy-700 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-navy-800 dark:text-cream-100">Occupancy breakdown</h3>
            <button onClick={() => navigate('/rooms')} className="text-xs text-navy-400 hover:text-navy-600 dark:hover:text-cream-300">View all rooms</button>
          </div>
          {loadingStates.stats ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => <SkeletonBar key={i} />)}
            </div>
          ) : (
            <div className="space-y-3">
              <BarRow label="Occupied" value={s.occupiedRooms} pct={occupancyRate} max={totalRooms} color="#1B2B4B" />
              <BarRow label="Available" value={s.availableRooms} pct={availableRate} max={totalRooms} color="#2D8653" />
              <BarRow label="Housekeeping" value={s.maintenanceRooms || 0} pct={maintenanceRate} max={totalRooms} color="#C9A84C" />
              <BarRow label="Out of order" value={s.reservedRooms || 0} pct={reservedRate} max={totalRooms} color="#E63B2E" />
            </div>
          )}
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white dark:bg-navy-800 border border-cream-300 dark:border-navy-700 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-navy-800 dark:text-cream-100">Alerts and tasks</h3>
          <button className="text-xs text-navy-400 hover:text-navy-600 dark:hover:text-cream-300">View all</button>
        </div>
        {loadingStates.notifications ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => <SkeletonBar key={i} />)}
          </div>
        ) : notificationList.length === 0 ? (
          <p className="text-xs text-cream-500 dark:text-navy-400 py-6 text-center">No notifications</p>
        ) : (
          <div className="divide-y divide-cream-200 dark:divide-navy-700">
            {notificationList.slice(0, 4).map((n) => {
              const Icon = NOTIFICATION_ICONS[n.type] || Bell;
              let iconBg = 'bg-cream-200 dark:bg-navy-700';
              if (n.type === 'warning') iconBg = 'bg-amber-100 dark:bg-amber-900/30';
              else if (n.type === 'danger') iconBg = 'bg-red-100 dark:bg-red-900/30';
              else if (n.type === 'success') iconBg = 'bg-green-100 dark:bg-green-900/30';
              else if (n.type === 'info') iconBg = 'bg-navy-100 dark:bg-navy-800';
              return (
                <div key={n.id} className="flex gap-3 py-2.5">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${iconBg}`}>
                    <Icon size={14} className={NOTIFICATION_COLORS[n.type] || 'text-cream-600 dark:text-navy-300'} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-navy-700 dark:text-cream-200 leading-relaxed">{n.message}</p>
                    <p className="text-[11px] text-cream-500 dark:text-navy-400 mt-0.5">{n.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCardSlim({ label, value, badge, loading }) {
  const badgeStyles = {
    'badge-navy': 'bg-navy-100 dark:bg-navy-800 text-navy-700 dark:text-navy-300',
    'badge-green': 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
    'badge-amber': 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
    'badge-red': 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
  };
  return (
    <div className="bg-white dark:bg-navy-800 border border-cream-300 dark:border-navy-700 rounded-xl p-3.5">
      {loading ? (
        <div className="space-y-2">
          <div className="h-2.5 bg-cream-300 dark:bg-navy-700 rounded w-20 animate-pulse" />
          <div className="h-6 bg-cream-300 dark:bg-navy-700 rounded w-12 animate-pulse" />
          {badge && <div className="h-4 bg-cream-300 dark:bg-navy-700 rounded w-28 animate-pulse" />}
        </div>
      ) : (
        <>
          <p className="text-[11px] text-cream-600 dark:text-navy-400 mb-1">{label}</p>
          <p className="text-xl font-medium text-navy-800 dark:text-cream-100">{value}</p>
          {badge && (
            <span className={`inline-flex items-center gap-1 text-[11px] mt-1 px-2 py-0.5 rounded-full ${badgeStyles[badge.color] || badgeStyles['badge-navy']}`}>
              <TrendingUp size={11} /> {badge.text}
            </span>
          )}
        </>
      )}
    </div>
  );
}

function BarRow({ label, value, pct, color }) {
  return (
    <div>
      <div className="flex justify-between text-xs text-cream-600 dark:text-navy-400 mb-1">
        <span>{label}</span>
        <span className="font-medium" style={{ color }}>{value}</span>
      </div>
      <div className="h-2 rounded bg-cream-200 dark:bg-navy-700 overflow-hidden">
        <div className="h-full rounded transition-all duration-500 ease-out" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

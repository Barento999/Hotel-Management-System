import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarCheck, BedDouble, Bed, DollarSign, Users, CreditCard, SprayCan, UtensilsCrossed,
  Plus, LogIn, Receipt, Bell, BellOff, Clock, CheckCircle2, AlertCircle, Info,   ArrowRight, RefreshCw, TrendingUp,
  TrendingDown, Calendar, ChevronRight, Zap, BarChart3,   Building2, UserCheck, LogOut, PieChart,
  Coffee, ClipboardList, Star, ArrowUpRight, Home, Luggage,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell,
} from 'recharts';
import dashboardService from '../../services/dashboardService';
import Badge from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const PIE_COLORS = ['#1B2B4B', '#2D8653', '#C9A84C', '#6B4E9A', '#E63B2E'];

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
  { name: 'Suite', value: 8, color: '#C9A84C' },   { name: 'Deluxe', value: 10, color: '#6B4E9A' },
  { name: 'Presidential', value: 5, color: '#E63B2E' },
];

const FALLBACK_ACTIVITIES = [
  { id: 1, type: 'checkin', description: 'John Smith checked into Room 301', time: '5 min ago', icon: LogIn, color: 'bg-emerald-500' },
  { id: 2, type: 'booking', description: 'New booking from Sarah Johnson – Suite 501', time: '18 min ago', icon: Plus, color: 'bg-navy-500' },
  { id: 3, type: 'payment', description: 'Payment of $850 received from Room 204', time: '32 min ago', icon: DollarSign, color: 'bg-purple-500' },
  { id: 4, type: 'checkout', description: 'Mike Davis checked out from Room 102', time: '1 hr ago', icon: LogOut, color: 'bg-amber-500' },
  { id: 5, type: 'housekeeping', description: 'Room 415 marked ready for cleaning', time: '2 hr ago', icon: SprayCan, color: 'bg-alert-500' },
];

const FALLBACK_NOTIFICATIONS = [
  { id: 1, title: 'Overdue Payment', message: 'Room 302 has unpaid balance of $1,200', time: '10 min ago', read: false, type: 'warning' },
  { id: 2, title: 'Maintenance Request', message: 'AC unit in Room 108 needs repair', time: '25 min ago', read: false, type: 'danger' },
  { id: 3, title: 'VIP Guest Arriving', message: 'President Suite reserved for arriving today', time: '1 hr ago', read: true, type: 'info' },
  { id: 4, title: 'Daily Report Ready', message: "Yesterday's revenue report has been generated", time: '3 hr ago', read: true, type: 'success' },
];

const FALLBACK_UPCOMING = [
  { id: 1, guest: 'Emma Wilson', room: '305', type: 'check-in', date: 'Today, 2:00 PM', status: 'confirmed' },
  { id: 2, guest: 'Robert Brown', room: '201', type: 'check-in', date: 'Today, 4:00 PM', status: 'pending' },
  { id: 3, guest: 'Lisa Anderson', room: '410', type: 'check-out', date: 'Today, 11:00 AM', status: 'pending' },
  { id: 4, guest: 'David Chen', room: '105', type: 'check-out', date: 'Today, 12:00 PM', status: 'completed' },
];

const QUICK_ACTIONS = [
  { label: 'New Booking', icon: Plus, color: 'bg-blue-500', path: '/bookings' },
  { label: 'Check In', icon: LogIn, color: 'bg-emerald-500', path: '/bookings' },
  { label: 'Add Guest', icon: UserCheck, color: 'bg-purple-500', path: '/guests' },
  { label: 'Room Status', icon: BedDouble, color: 'bg-amber-500', path: '/rooms' },
  { label: 'View Reports', icon: BarChart3, color: 'bg-gold-600', path: '/reports' },
  { label: 'Restaurant', icon: Coffee, color: 'bg-alert-500', path: '/restaurant' },
];

const NOTIFICATION_ICONS = { warning: AlertCircle, danger: AlertCircle, info: Info, success: CheckCircle2 };
const NOTIFICATION_COLORS = { warning: 'text-amber-600', danger: 'text-alert-600', info: 'text-blue-600', success: 'text-emerald-600' };

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getTodayDate() {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value);
}

function SkeletonBar() {
  return <div className="h-3 rounded bg-cream-300 dark:bg-navy-700 animate-pulse" style={{ width: `${60 + Math.random() * 40}%` }} />;
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-navy-800 border border-cream-300 dark:border-navy-700 rounded-lg shadow-lg p-3">
      <p className="text-sm font-semibold text-navy-800 dark:text-cream-100 mb-1.5">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="text-sm text-cream-600 dark:text-navy-300 flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
          {entry.name === 'revenue' ? `Revenue: ${formatCurrency(entry.value)}` : `Bookings: ${entry.value}`}
        </p>
      ))}
    </div>
  );
};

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
      const res = await dashboardService.getRecentActivity({ limit: 8 });
      const raw = res.data;
      if (raw && (raw.recentBookings || raw.recentPayments || raw.recentCheckIns)) {
        const items = [];
        for (const b of (raw.recentBookings || []))
          items.push({ id: `b-${b.id}`, type: 'booking', description: `${b.customer?.user?.fullName || 'Guest'} — Room ${b.room?.roomNumber || ''} (${b.status})`, time: new Date(b.createdAt).toLocaleString(), icon: LogIn, color: 'bg-navy-500', date: new Date(b.createdAt) });
        for (const p of (raw.recentPayments || []))
          items.push({ id: `p-${p.id}`, type: 'payment', description: `Payment ${p.paymentNumber} — $${p.amount} (${p.status})`, time: new Date(p.createdAt).toLocaleString(), icon: CreditCard, color: 'bg-emerald-500', date: new Date(p.createdAt) });
        items.sort((a, b) => b.date - a.date);
        setActivities(items.slice(0, 8));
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
  const gridStroke = isDark ? '#2C3F61' : '#F0EBE1';
  const axisTickFill = isDark ? '#778BB4' : '#8F8471';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-navy-800 dark:text-cream-100">
              {getGreeting()}, {user?.full_name || user?.name || 'Admin'}
            </h1>
            <Badge variant="info" size="sm" dot>Live</Badge>
          </div>
          <div className="flex items-center gap-3 mt-1">
            <p className="text-sm text-cream-600 dark:text-navy-400">
              {getTodayDate()}
            </p>
            <span className="w-1 h-1 rounded-full bg-cream-400 dark:bg-navy-500" />
            <p className="text-sm text-cream-600 dark:text-navy-400">
              {s.occupiedRooms}/{totalRooms} rooms occupied
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => { fetchStats(); fetchRevenue(); fetchRoomTypes(); fetchActivities(); fetchNotifications(); }}
            className="p-2 rounded-lg border border-cream-300 dark:border-navy-700 text-cream-600 dark:text-navy-400 hover:bg-cream-100 dark:hover:bg-navy-700 transition-colors"
            title="Refresh"
          >
            <RefreshCw size={16} />
          </button>
          <button
            onClick={() => navigate('/bookings')}
            className="bg-gold-500 text-navy-900 hover:bg-gold-600 text-sm font-medium px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 shadow-sm shadow-gold-500/20"
          >
            <Plus size={14} /> New reservation
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        <StatCardEnhanced
          label="Occupied"
          value={s.occupiedRooms}
          icon={BedDouble}
          color="blue"
          trend="up"
          trendValue={`${occupancyRate}%`}
          loading={loadingStates.stats}
          onClick={() => navigate('/rooms')}
        />
        <StatCardEnhanced
          label="Available"
          value={s.availableRooms}
          icon={Bed}
          color="emerald"
          trend="down"
          trendValue={s.availableTrendValue}
          loading={loadingStates.stats}
          onClick={() => navigate('/rooms')}
        />
        <StatCardEnhanced
          label="Check-ins"
          value={s.todayBookings}
          icon={LogIn}
          color="purple"
          trend="up"
          trendValue={s.bookingsTrendValue}
          loading={loadingStates.stats}
        />
        <StatCardEnhanced
          label="Revenue"
          value={formatCurrency(s.revenueToday || 0)}
          icon={DollarSign}
          color="gold"
          trend="up"
          trendValue={s.revenueTrendValue}
          loading={loadingStates.stats}
        />
        <StatCardEnhanced
          label="Guests"
          value={s.totalGuests}
          icon={Users}
          color="amber"
          trend="up"
          trendValue="+5%"
          loading={loadingStates.stats}
          onClick={() => navigate('/guests')}
        />
        <StatCardEnhanced
          label="Pending Pay"
          value={s.pendingPayments}
          icon={Receipt}
          color="red"
          trend={s.pendingPayments > 5 ? 'up' : 'down'}
          trendValue={s.pendingPayments > 5 ? '+2' : '-1'}
          loading={loadingStates.stats}
          onClick={() => navigate('/billing/invoices')}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-navy-800 border border-cream-300 dark:border-navy-700 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between px-5 py-4 border-b border-cream-300 dark:border-navy-700">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-gold-50 dark:bg-gold-900/20">
                <BarChart3 size={16} className="text-gold-600 dark:text-gold-400" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-navy-800 dark:text-cream-100">Revenue Trends</h3>
                <p className="text-xs text-cream-500 dark:text-navy-400">Monthly revenue & booking volume</p>
              </div>
            </div>
            <button onClick={fetchRevenue} className="text-xs text-navy-400 hover:text-navy-600 dark:hover:text-cream-300 flex items-center gap-1">
              <RefreshCw size={12} /> Refresh
            </button>
          </div>
          <div className="p-5">
            {loadingStates.revenue ? (
              <div className="h-52 bg-cream-100 dark:bg-navy-700 rounded-lg animate-pulse" />
            ) : (
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueChart} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#C9A84C" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#C9A84C" stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="bookGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1B2B4B" stopOpacity={0.15} />
                        <stop offset="100%" stopColor="#1B2B4B" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: axisTickFill }} axisLine={{ stroke: gridStroke }} tickLine={false} />
                    <YAxis yAxisId="revenue" tick={{ fontSize: 11, fill: axisTickFill }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                    <YAxis yAxisId="bookings" orientation="right" tick={{ fontSize: 11, fill: axisTickFill }} axisLine={false} tickLine={false} domain={[0, 'auto']} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area yAxisId="revenue" type="monotone" dataKey="revenue" stroke="#C9A84C" strokeWidth={2.5} fill="url(#revGrad)" dot={{ r: 0 }} activeDot={{ r: 4, fill: '#C9A84C' }} />
                    <Area yAxisId="bookings" type="monotone" dataKey="bookings" stroke="#1B2B4B" strokeWidth={2} fill="url(#bookGrad)" dot={{ r: 0 }} activeDot={{ r: 4, fill: '#1B2B4B' }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        {/* Room Type Distribution */}
        <div className="bg-white dark:bg-navy-800 border border-cream-300 dark:border-navy-700 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between px-5 py-4 border-b border-cream-300 dark:border-navy-700">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-900/20">
                <PieChart size={16} className="text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-navy-800 dark:text-cream-100">Room Types</h3>
                <p className="text-xs text-cream-500 dark:text-navy-400">{totalRooms} total rooms</p>
              </div>
            </div>
          </div>
          <div className="p-5">
            {loadingStates.roomTypes ? (
              <div className="h-52 bg-cream-100 dark:bg-navy-700 rounded-lg animate-pulse" />
            ) : (
              <div className="flex flex-col items-center">
                <div className="h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Pie data={roomTypeChart} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={3} dataKey="value">
                        {roomTypeChart.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                        ))}
                      </Pie>
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-2 w-full">
                  {roomTypeChart.map((item) => (
                    <div key={item.name} className="flex items-center gap-2 text-xs">
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="text-navy-600 dark:text-navy-400">{item.name}</span>
                      <span className="font-semibold text-navy-800 dark:text-cream-100 ml-auto">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Middle row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Occupancy Breakdown */}
        <div className="bg-white dark:bg-navy-800 border border-cream-300 dark:border-navy-700 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between px-5 py-4 border-b border-cream-300 dark:border-navy-700">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                <Building2 size={16} className="text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-sm font-semibold text-navy-800 dark:text-cream-100">Occupancy</h3>
            </div>
            <button onClick={() => navigate('/rooms')} className="text-xs text-navy-400 hover:text-navy-600 dark:hover:text-cream-300 flex items-center gap-0.5">
              View all <ChevronRight size={12} />
            </button>
          </div>
          <div className="p-5">
            {loadingStates.stats ? (
              <div className="space-y-4">
                {Array.from({ length: 4 }).map((_, i) => <SkeletonBar key={i} />)}
              </div>
            ) : (
              <div className="space-y-4">
                <BarRow label="Occupied" value={s.occupiedRooms} pct={occupancyRate} color="#1B2B4B" />
                <BarRow label="Available" value={s.availableRooms} pct={availableRate} color="#2D8653" />
                <BarRow label="Housekeeping" value={s.maintenanceRooms || 0} pct={maintenanceRate} color="#C9A84C" />
                <BarRow label="Out of order" value={s.reservedRooms || 0} pct={reservedRate} color="#E63B2E" />
                <div className="pt-2 border-t border-cream-200 dark:border-navy-700">
                  <div className="flex justify-between text-sm font-medium">
                    <span className="text-navy-600 dark:text-navy-400">Total</span>
                    <span className="text-navy-800 dark:text-cream-100">{totalRooms} rooms</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-navy-800 border border-cream-300 dark:border-navy-700 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2.5 px-5 py-4 border-b border-cream-300 dark:border-navy-700">
            <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-900/20">
              <Zap size={16} className="text-amber-600 dark:text-amber-400" />
            </div>
            <h3 className="text-sm font-semibold text-navy-800 dark:text-cream-100">Quick Actions</h3>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-2 gap-2.5">
              {QUICK_ACTIONS.map((action) => (
                <button
                  key={action.label}
                  onClick={() => navigate(action.path)}
                  className="flex items-center gap-2.5 p-3 rounded-lg border border-cream-300 dark:border-navy-700 hover:bg-cream-50 dark:hover:bg-navy-700/50 hover:border-cream-400 dark:hover:border-navy-600 transition-all group"
                >
                  <div className={`w-8 h-8 rounded-lg ${action.color} flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform`}>
                    <action.icon size={15} />
                  </div>
                  <span className="text-sm font-medium text-navy-700 dark:text-cream-300">{action.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Restaurant / Orders mini */}
        <div className="bg-white dark:bg-navy-800 border border-cream-300 dark:border-navy-700 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between px-5 py-4 border-b border-cream-300 dark:border-navy-700">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-gold-50 dark:bg-gold-900/20">
                <Coffee size={16} className="text-gold-600 dark:text-gold-400" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-navy-800 dark:text-cream-100">Restaurant</h3>
                <p className="text-xs text-cream-500 dark:text-navy-400">Today's orders</p>
              </div>
            </div>
            <Badge variant="warning" size="sm" dot>{s.restaurantOrders || 23} active</Badge>
          </div>
          <div className="p-5 space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg bg-cream-50 dark:bg-navy-700/50">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                  <UtensilsCrossed size={14} className="text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-navy-800 dark:text-cream-100">Room 204</p>
                  <p className="text-xs text-cream-500 dark:text-navy-400">3 items • $54.00</p>
                </div>
              </div>
              <Badge variant="warning" size="sm">Preparing</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-cream-50 dark:bg-navy-700/50">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                  <UtensilsCrossed size={14} className="text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-navy-800 dark:text-cream-100">Room 310</p>
                  <p className="text-xs text-cream-500 dark:text-navy-400">2 items • $32.50</p>
                </div>
              </div>
              <Badge variant="success" size="sm">Delivered</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-cream-50 dark:bg-navy-700/50">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                  <UtensilsCrossed size={14} className="text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-navy-800 dark:text-cream-100">Room 105</p>
                  <p className="text-xs text-cream-500 dark:text-navy-400">1 item • $18.00</p>
                </div>
              </div>
              <Badge variant="info" size="sm">New</Badge>
            </div>
            <button
              onClick={() => navigate('/restaurant')}
              className="w-full text-center text-xs font-medium text-navy-400 hover:text-navy-600 dark:hover:text-cream-300 py-1.5 transition-colors"
            >
              View all orders
            </button>
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Activity */}
        <div className="bg-white dark:bg-navy-800 border border-cream-300 dark:border-navy-700 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between px-5 py-4 border-b border-cream-300 dark:border-navy-700">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
                <ClipboardList size={16} className="text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-sm font-semibold text-navy-800 dark:text-cream-100">Recent Activity</h3>
            </div>
            <button onClick={() => navigate('/bookings')} className="text-xs text-navy-400 hover:text-navy-600 dark:hover:text-cream-300 flex items-center gap-0.5">
              View all <ChevronRight size={12} />
            </button>
          </div>
          <div className="p-5">
            {loadingStates.activities ? (
              <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => <SkeletonBar key={i} />)}
              </div>
            ) : activityList.length === 0 ? (
              <p className="text-sm text-cream-500 dark:text-navy-400 py-6 text-center">No recent activity</p>
            ) : (
              <div className="relative">
                <div className="absolute left-[15px] top-2 bottom-2 w-0.5 bg-cream-200 dark:bg-navy-700" />
                <div className="space-y-0">
                  {activityList.slice(0, 6).map((act, idx) => (
                    <div key={act.id || idx} className="flex gap-3.5 py-2.5 relative">
                      <div className={`w-8 h-8 rounded-full ${act.color || 'bg-navy-500'} flex items-center justify-center flex-shrink-0 shadow-sm z-10`}>
                        <act.icon size={14} className="text-white" />
                      </div>
                      <div className="flex-1 min-w-0 pt-0.5">
                        <p className="text-sm text-navy-700 dark:text-cream-200 leading-snug">{act.description}</p>
                        <p className="text-xs text-cream-500 dark:text-navy-400 mt-0.5">{act.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Notifications & Upcoming */}
        <div className="bg-white dark:bg-navy-800 border border-cream-300 dark:border-navy-700 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between px-5 py-4 border-b border-cream-300 dark:border-navy-700">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-red-50 dark:bg-red-900/20">
                <Bell size={16} className="text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-navy-800 dark:text-cream-100">Alerts & Tasks</h3>
                <p className="text-xs text-cream-500 dark:text-navy-400">{notificationList.filter(n => !n.read).length} unread</p>
              </div>
            </div>
            <button onClick={() => navigate('/housekeeping')} className="text-xs text-navy-400 hover:text-navy-600 dark:hover:text-cream-300 flex items-center gap-0.5">
              View all <ChevronRight size={12} />
            </button>
          </div>
          <div className="p-5">
            {loadingStates.notifications ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => <SkeletonBar key={i} />)}
              </div>
            ) : notificationList.length === 0 ? (
              <p className="text-sm text-cream-500 dark:text-navy-400 py-6 text-center">No notifications</p>
            ) : (
              <div className="divide-y divide-cream-200 dark:divide-navy-700">
                {notificationList.slice(0, 4).map((n) => {
                  const Icon = NOTIFICATION_ICONS[n.type] || Bell;
                  let iconBg = 'bg-cream-200 dark:bg-navy-700';
                  if (n.type === 'warning') iconBg = 'bg-amber-100 dark:bg-amber-900/30';
                  else if (n.type === 'danger') iconBg = 'bg-red-100 dark:bg-red-900/30';
                  else if (n.type === 'success') iconBg = 'bg-emerald-100 dark:bg-emerald-900/30';
                  else if (n.type === 'info') iconBg = 'bg-blue-100 dark:bg-blue-900/30';
                  return (
                    <div key={n.id} className="flex gap-3 py-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${iconBg}`}>
                        <Icon size={15} className={NOTIFICATION_COLORS[n.type] || 'text-cream-600 dark:text-navy-300'} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          {!n.read && <span className="w-2 h-2 rounded-full bg-gold-500 flex-shrink-0" />}
                          <p className={`text-sm leading-snug ${n.read ? 'text-navy-600 dark:text-cream-300' : 'text-navy-800 dark:text-cream-100 font-medium'}`}>
                            {n.message}
                          </p>
                        </div>
                        <p className="text-xs text-cream-500 dark:text-navy-400 mt-0.5">{n.time}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-3 pt-3 border-t border-cream-200 dark:border-navy-700">
              <div className="flex items-center gap-2.5 mb-3">
                <Calendar size={14} className="text-navy-400" />
                <h4 className="text-xs font-semibold text-navy-600 dark:text-navy-400 uppercase tracking-wider">Today's Schedule</h4>
              </div>
              <div className="space-y-2">
                {FALLBACK_UPCOMING.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 py-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                      item.type === 'check-in' ? 'bg-emerald-500' : 'bg-amber-500'
                    }`} />
                    <div className="flex-1 min-w-0 flex items-center justify-between">
                      <div>
                        <p className="text-sm text-navy-700 dark:text-cream-300 leading-tight">
                          <span className="font-medium">{item.guest}</span>
                          <span className="text-cream-500 dark:text-navy-400"> — Room {item.room}</span>
                        </p>
                        <p className="text-xs text-cream-500 dark:text-navy-400">{item.date}</p>
                      </div>
                      <Badge variant={item.status === 'confirmed' ? 'success' : item.status === 'pending' ? 'warning' : 'default'} size="sm">
                        {item.type === 'check-in' ? 'Check-in' : 'Check-out'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCardEnhanced({ label, value, icon: Icon, color, trend, trendValue, loading, onClick }) {
  const borderColors = {
    blue: 'border-l-blue-500',
    emerald: 'border-l-emerald-500',
    purple: 'border-l-purple-500',
    gold: 'border-l-gold-500',
    amber: 'border-l-amber-500',
    red: 'border-l-alert-500',
  };

  const iconBgColors = {
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
    purple: 'bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
    gold: 'bg-gold-50 text-gold-600 dark:bg-gold-900/30 dark:text-gold-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
    red: 'bg-alert-50 text-alert-600 dark:bg-alert-900/30 dark:text-alert-400',
  };

  return (
    <div
      onClick={onClick}
      className={`
        bg-white dark:bg-navy-800 rounded-xl border border-cream-300 dark:border-navy-700
        border-l-4 ${borderColors[color] || borderColors.blue}
        p-4 shadow-sm transition-all duration-200
        ${onClick ? 'cursor-pointer hover:shadow-md hover:-translate-y-0.5' : ''}
      `}
    >
      {loading ? (
        <div className="space-y-2">
          <div className="h-2.5 bg-cream-300 dark:bg-navy-700 rounded w-16 animate-pulse" />
          <div className="h-6 bg-cream-300 dark:bg-navy-700 rounded w-12 animate-pulse" />
          {trend && <div className="h-3 bg-cream-300 dark:bg-navy-700 rounded w-20 animate-pulse" />}
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between mb-2">
            <p className="text-xs font-medium text-cream-600 dark:text-navy-400 uppercase tracking-wider">{label}</p>
            {Icon && (
              <div className={`p-1.5 rounded-lg ${iconBgColors[color] || iconBgColors.blue}`}>
                <Icon size={14} />
              </div>
            )}
          </div>
          <p className="text-lg font-bold text-navy-800 dark:text-cream-100 leading-tight">{value}</p>
          {trend && trendValue && (
            <div className="flex items-center gap-1 mt-1.5">
              {trend === 'up' ? (
                <TrendingUp size={12} className="text-emerald-500" />
              ) : (
                <TrendingDown size={12} className="text-alert-500" />
              )}
              <span className={`text-xs font-medium ${trend === 'up' ? 'text-emerald-600 dark:text-emerald-400' : 'text-alert-600 dark:text-alert-400'}`}>
                {trendValue}
              </span>
            </div>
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
        <span className="font-semibold text-navy-700 dark:text-cream-300">{value} ({pct}%)</span>
      </div>
      <div className="h-2.5 rounded-lg bg-cream-200 dark:bg-navy-700 overflow-hidden">
        <div
          className="h-full rounded-lg transition-all duration-700 ease-out"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

import { useState, useEffect, useMemo } from 'react';
import {
  BarChart3, Calendar, TrendingUp, Users, DollarSign, BedDouble,
  Download, FileText, FileSpreadsheet, FileDown, PieChart as PieIcon,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, Legend,
} from 'recharts';
import reportService from '../../services/reportService';
import Tabs from '../../components/ui/Tabs';
import Card from '../../components/ui/Card';
import StatCard from '../../components/ui/StatCard';
import Button from '../../components/ui/Button';
import DatePicker from '../../components/ui/DatePicker';
import Select from '../../components/ui/Select';
import ProgressBar from '../../components/ui/ProgressBar';
import { useToast } from '../../components/ui/Toast';
import { formatCurrency, formatDate } from '../../utils/helpers';

const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#64748b'];

function ReportTab({ title, loading, children }) {
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse" />
          ))}
        </div>
        <div className="h-80 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse" />
      </div>
    );
  }
  return <div className="space-y-6">{children}</div>;
}

function ExportButtons({ toast }) {
  const handleExport = (type) => {
    toast.info(`${type} export feature coming soon`);
  };
  return (
    <div className="flex items-center gap-2">
      <Button variant="ghost" size="sm" leftIcon={FileText} onClick={() => handleExport('PDF')}>PDF</Button>
      <Button variant="ghost" size="sm" leftIcon={FileSpreadsheet} onClick={() => handleExport('Excel')}>Excel</Button>
      <Button variant="ghost" size="sm" leftIcon={FileDown} onClick={() => handleExport('CSV')}>CSV</Button>
    </div>
  );
}

export default function Reports() {
  const { info } = useToast();
  const [activeTab, setActiveTab] = useState('daily');
  const [loading, setLoading] = useState(true);

  const [dailyDate, setDailyDate] = useState(new Date().toISOString().split('T')[0]);
  const [weeklyDate, setWeeklyDate] = useState(new Date().toISOString().split('T')[0]);
  const [monthlyMonth, setMonthlyMonth] = useState(String(new Date().getMonth() + 1).padStart(2, '0'));
  const [monthlyYear, setMonthlyYear] = useState(String(new Date().getFullYear()));
  const [yearlyYear, setYearlyYear] = useState(String(new Date().getFullYear()));
  const [occupancyFrom, setOccupancyFrom] = useState('');
  const [occupancyTo, setOccupancyTo] = useState('');

  const [dailyData, setDailyData] = useState(null);
  const [weeklyData, setWeeklyData] = useState(null);
  const [monthlyData, setMonthlyData] = useState(null);
  const [yearlyData, setYearlyData] = useState(null);
  const [occupancyData, setOccupancyData] = useState(null);
  const [revenueData, setRevenueData] = useState(null);
  const [guestData, setGuestData] = useState(null);
  const [expenseData, setExpenseData] = useState(null);

  const fetchReport = async (type, params = {}) => {
    setLoading(true);
    try {
      let res;
      switch (type) {
        case 'daily':
          res = await reportService.daily({ date: dailyDate, ...params });
          setDailyData(res.data);
          break;
        case 'weekly':
          res = await reportService.weekly({ date: weeklyDate, ...params });
          setWeeklyData(res.data);
          break;
        case 'monthly':
          res = await reportService.monthly({ month: monthlyMonth, year: monthlyYear, ...params });
          setMonthlyData(res.data);
          break;
        case 'yearly':
          res = await reportService.yearly({ year: yearlyYear, ...params });
          setYearlyData(res.data);
          break;
        case 'occupancy':
          res = await reportService.occupancy({ date_from: occupancyFrom, date_to: occupancyTo, ...params });
          setOccupancyData(res.data);
          break;
        case 'revenue':
          res = await reportService.revenue(params);
          setRevenueData(res.data);
          break;
        case 'guest':
          res = await reportService.guest(params);
          setGuestData(res.data);
          break;
        case 'expense':
          res = await reportService.expense(params);
          setExpenseData(res.data);
          break;
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport(activeTab);
  }, [activeTab, dailyDate, weeklyDate, monthlyMonth, monthlyYear, yearlyYear, occupancyFrom, occupancyTo]);

  const tabs = [
    { key: 'daily', label: 'Daily', icon: Calendar },
    { key: 'weekly', label: 'Weekly', icon: BarChart3 },
    { key: 'monthly', label: 'Monthly', icon: TrendingUp },
    { key: 'yearly', label: 'Yearly', icon: BarChart3 },
    { key: 'occupancy', label: 'Occupancy', icon: BedDouble },
    { key: 'revenue', label: 'Revenue', icon: DollarSign },
    { key: 'guest', label: 'Guest', icon: Users },
    { key: 'expense', label: 'Expense', icon: PieIcon },
  ];

  const yearOptions = Array.from({ length: 10 }, (_, i) => {
    const y = new Date().getFullYear() - i;
    return { value: String(y), label: String(y) };
  });
  const monthOptions = [
    { value: '01', label: 'January' }, { value: '02', label: 'February' },
    { value: '03', label: 'March' }, { value: '04', label: 'April' },
    { value: '05', label: 'May' }, { value: '06', label: 'June' },
    { value: '07', label: 'July' }, { value: '08', label: 'August' },
    { value: '09', label: 'September' }, { value: '10', label: 'October' },
    { value: '11', label: 'November' }, { value: '12', label: 'December' },
  ];

  const renderDailyReport = () => {
    const summary = dailyData || {};
    const bookings = summary.bookings || summary.total_bookings || 0;
    const revenue = summary.revenue || summary.total_revenue || 0;
    const occupancy = summary.occupancy || summary.occupancy_rate || 0;
    const checkIns = summary.check_ins || summary.checkIns || 0;
    const checkOuts = summary.check_outs || summary.checkOuts || 0;

    const revenueBreakdown = summary.revenue_breakdown || summary.breakdown || [];
    const chartData = Array.isArray(revenueBreakdown)
      ? revenueBreakdown.map((r) => ({ name: r.category || r.name, value: Number(r.amount || r.value || 0) }))
      : Object.entries(revenueBreakdown).map(([name, value]) => ({ name, value: Number(value) }));

    return (
      <ReportTab loading={loading}>
        <div className="flex items-center justify-between">
          <DatePicker label="Select Date" value={dailyDate} onChange={(e) => setDailyDate(e.target.value)} className="w-56" />
          <ExportButtons toast={info} />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <StatCard title="Bookings" value={bookings} icon={Calendar} color="blue" />
          <StatCard title="Revenue" value={formatCurrency(revenue)} icon={DollarSign} color="emerald" />
          <StatCard title="Occupancy" value={`${occupancy}%`} icon={BedDouble} color="amber" />
          <StatCard title="Check-ins" value={checkIns} icon={TrendingUp} color="purple" />
          <StatCard title="Check-outs" value={checkOuts} icon={TrendingUp} color="cyan" />
        </div>
        <Card headerTitle="Revenue Breakdown">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-slate-400 text-sm">No data available</div>
          )}
        </Card>
      </ReportTab>
    );
  };

  const renderWeeklyReport = () => {
    const data = weeklyData || {};
    const dailyTrend = data.daily_trend || data.trend || [];
    const prevWeek = data.previous_week || data.comparison || {};

    return (
      <ReportTab loading={loading}>
        <div className="flex items-center justify-between">
          <DatePicker label="Select Week" value={weeklyDate} onChange={(e) => setWeeklyDate(e.target.value)} className="w-56" />
          <ExportButtons toast={info} />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Revenue" value={formatCurrency(data.total_revenue || 0)} icon={DollarSign} color="emerald" />
          <StatCard title="Total Bookings" value={data.total_bookings || 0} icon={Calendar} color="blue" />
          <StatCard title="Avg Occupancy" value={`${data.avg_occupancy || 0}%`} icon={BedDouble} color="amber" />
          <StatCard title="Prev Week" value={formatCurrency(prevWeek.total_revenue || 0)} icon={TrendingUp} color="purple" />
        </div>
        <Card headerTitle="Daily Trend">
          {dailyTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => typeof v === 'number' && v > 100 ? formatCurrency(v) : v} />
                <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} name="Revenue" />
                <Line type="monotone" dataKey="bookings" stroke="#10b981" strokeWidth={2} name="Bookings" />
                <Legend />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-slate-400 text-sm">No data available</div>
          )}
        </Card>
      </ReportTab>
    );
  };

  const renderMonthlyReport = () => {
    const data = monthlyData || {};
    const revenueChart = data.revenue_chart || data.revenue_trend || [];
    const occupancyChart = data.occupancy_chart || data.occupancy_trend || [];
    const topRoomTypes = data.top_room_types || data.room_types || [];
    const guestDemo = data.guest_demographics || data.demographics || [];

    return (
      <ReportTab loading={loading}>
        <div className="flex items-center justify-between">
          <div className="flex items-end gap-3">
            <Select label="Month" options={monthOptions} value={monthlyMonth} onChange={(e) => setMonthlyMonth(e.target.value)} className="w-40" />
            <Select label="Year" options={yearOptions} value={monthlyYear} onChange={(e) => setMonthlyYear(e.target.value)} className="w-32" />
          </div>
          <ExportButtons toast={info} />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Revenue" value={formatCurrency(data.total_revenue || 0)} icon={DollarSign} color="emerald" />
          <StatCard title="Total Bookings" value={data.total_bookings || 0} icon={Calendar} color="blue" />
          <StatCard title="Avg Occupancy" value={`${data.avg_occupancy || 0}%`} icon={BedDouble} color="amber" />
          <StatCard title="Total Guests" value={data.total_guests || 0} icon={Users} color="purple" />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card headerTitle="Revenue Trend">
            {revenueChart.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={revenueChart}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(v) => formatCurrency(v)} />
                  <Area type="monotone" dataKey="revenue" stroke="#10b981" fill="url(#revGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[250px] text-slate-400 text-sm">No data</div>
            )}
          </Card>
          <Card headerTitle="Occupancy Trend">
            {occupancyChart.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={occupancyChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
                <Tooltip formatter={(v) => `${v}%`} />
                <Bar dataKey="occupancy" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[250px] text-slate-400 text-sm">No data</div>
            )}
          </Card>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card headerTitle="Top Room Types">
            {topRoomTypes.length > 0 ? (
              <div className="space-y-3">
                {topRoomTypes.map((rt, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-sm text-slate-700 dark:text-slate-300">{rt.name || rt.type}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-slate-800 dark:text-white">{rt.bookings || rt.count || 0}</span>
                      <span className="text-xs text-slate-500">{formatCurrency(rt.revenue || rt.amount || 0)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">No data</p>
            )}
          </Card>
          <Card headerTitle="Guest Demographics">
            {guestDemo.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={guestDemo} dataKey="count" nameKey="category" cx="50%" cy="50%" outerRadius={70} label>
                    {guestDemo.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">No data</p>
            )}
          </Card>
        </div>
      </ReportTab>
    );
  };

  const renderYearlyReport = () => {
    const data = yearlyData || {};
    const monthlyTrend = data.monthly_trend || data.trend || [];
    const comparison = data.yoy_comparison || data.comparison || {};

    return (
      <ReportTab loading={loading}>
        <div className="flex items-center justify-between">
          <Select label="Year" options={yearOptions} value={yearlyYear} onChange={(e) => setYearlyYear(e.target.value)} className="w-36" />
          <ExportButtons toast={info} />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Revenue" value={formatCurrency(data.total_revenue || 0)} icon={DollarSign} color="emerald" />
          <StatCard title="Total Bookings" value={data.total_bookings || 0} icon={Calendar} color="blue" />
          <StatCard title="Avg Occupancy" value={`${data.avg_occupancy || 0}%`} icon={BedDouble} color="amber" />
          <StatCard
            title="YoY Growth"
            value={`${Number(data.yoy_growth || comparison.growth || 0) >= 0 ? '+' : ''}${data.yoy_growth || comparison.growth || 0}%`}
            icon={TrendingUp}
            color="purple"
            trend={Number(data.yoy_growth || comparison.growth || 0) >= 0 ? 'up' : 'down'}
          />
        </div>
        <Card headerTitle="Monthly Trend">
          {monthlyTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => typeof v === 'number' && v > 100 ? formatCurrency(v) : v} />
                <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Revenue" />
                <Bar dataKey="bookings" fill="#10b981" radius={[4, 4, 0, 0]} name="Bookings" />
                <Legend />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[350px] text-slate-400 text-sm">No data available</div>
          )}
        </Card>
      </ReportTab>
    );
  };

  const renderOccupancyReport = () => {
    const data = occupancyData || {};
    const trend = data.occupancy_trend || data.trend || [];
    const roomBreakdown = data.room_type_breakdown || data.room_breakdown || [];
    const floorData = data.floor_occupancy || data.floor_breakdown || [];

    return (
      <ReportTab loading={loading}>
        <div className="flex items-end gap-3">
          <DatePicker label="From" value={occupancyFrom} onChange={(e) => setOccupancyFrom(e.target.value)} className="w-48" />
          <DatePicker label="To" value={occupancyTo} onChange={(e) => setOccupancyTo(e.target.value)} className="w-48" />
          <ExportButtons toast={info} />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Avg Occupancy" value={`${data.avg_occupancy || 0}%`} icon={BedDouble} color="blue" />
          <StatCard title="Peak Occupancy" value={`${data.peak_occupancy || 0}%`} icon={TrendingUp} color="emerald" />
          <StatCard title="Total Rooms" value={data.total_rooms || 0} icon={BedDouble} color="amber" />
          <StatCard title="Available" value={data.available_rooms || 0} icon={BedDouble} color="purple" />
        </div>
        <Card headerTitle="Occupancy Rate Trend">
          {trend.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
                <Tooltip formatter={(v) => `${v}%`} />
                <Line type="monotone" dataKey="occupancy" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6' }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-slate-400 text-sm">No data</div>
          )}
        </Card>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card headerTitle="Room Type Breakdown">
            {roomBreakdown.length > 0 ? (
              <div className="space-y-3">
                {roomBreakdown.map((rb, i) => (
                  <ProgressBar
                    key={i}
                    label={rb.name || rb.type || rb.room_type}
                    value={rb.occupancy || rb.rate || rb.percentage || 0}
                    showValue
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">No data</p>
            )}
          </Card>
          <Card headerTitle="Floor-wise Occupancy">
            {floorData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={floorData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="floor" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
                  <Tooltip formatter={(v) => `${v}%`} />
                  <Bar dataKey="occupancy" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">No data</p>
            )}
          </Card>
        </div>
      </ReportTab>
    );
  };

  const renderRevenueReport = () => {
    const data = revenueData || {};
    const categoryData = data.by_category || data.categories || [];
    const paymentData = data.by_payment_method || data.payment_methods || [];
    const trendData = data.trend || data.revenue_trend || [];

    return (
      <ReportTab loading={loading}>
        <div className="flex justify-end">
          <ExportButtons toast={info} />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Revenue" value={formatCurrency(data.total_revenue || 0)} icon={DollarSign} color="emerald" />
          <StatCard title="Room Revenue" value={formatCurrency(data.room_revenue || 0)} icon={BedDouble} color="blue" />
          <StatCard title="F&B Revenue" value={formatCurrency(data.fb_revenue || 0)} icon={PieIcon} color="amber" />
          <StatCard title="Other Revenue" value={formatCurrency(data.other_revenue || 0)} icon={TrendingUp} color="purple" />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card headerTitle="Revenue by Category">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={categoryData} dataKey="amount" nameKey="category" cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={3}>
                    {categoryData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatCurrency(v)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-slate-400 text-sm">No data</div>
            )}
          </Card>
          <Card headerTitle="Revenue by Payment Method">
            {paymentData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={paymentData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="method" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(v) => formatCurrency(v)} />
                  <Bar dataKey="amount" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-slate-400 text-sm">No data</div>
            )}
          </Card>
        </div>
        <Card headerTitle="Revenue Trend">
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="revTrendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Area type="monotone" dataKey="revenue" stroke="#10b981" fill="url(#revTrendGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-slate-400 text-sm">No data</div>
          )}
        </Card>
      </ReportTab>
    );
  };

  const renderGuestReport = () => {
    const data = guestData || {};
    const topGuests = data.top_guests || data.guests || [];
    const countries = data.country_distribution || data.countries || [];
    const stats = data.stats || data;

    return (
      <ReportTab loading={loading}>
        <div className="flex justify-end">
          <ExportButtons toast={info} />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Guests" value={stats.total_guests || 0} icon={Users} color="blue" />
          <StatCard title="Repeat Rate" value={`${stats.repeat_rate || 0}%`} icon={TrendingUp} color="emerald" />
          <StatCard title="Avg Stay" value={`${stats.avg_stay || 0} nights`} icon={BedDouble} color="amber" />
          <StatCard title="Countries" value={countries.length || stats.countries_count || 0} icon={Users} color="purple" />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card headerTitle="Top Guests">
            {topGuests.length > 0 ? (
              <div className="space-y-3">
                {topGuests.map((g, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center text-sm font-medium">
                        {i + 1}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-slate-800 dark:text-white">{g.name || g.full_name}</p>
                        <p className="text-xs text-slate-500">{g.bookings || 0} bookings</p>
                      </div>
                    </div>
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-400">{formatCurrency(g.total_spent || g.amount || 0)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">No data</p>
            )}
          </Card>
          <Card headerTitle="Country Distribution">
            {countries.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={countries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="country" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">No data</p>
            )}
          </Card>
        </div>
      </ReportTab>
    );
  };

  const renderExpenseReport = () => {
    const data = expenseData || {};
    const categoryData = data.by_category || data.categories || [];
    const trendData = data.trend || data.monthly_trend || [];
    const topItems = data.top_items || data.items || [];

    return (
      <ReportTab loading={loading}>
        <div className="flex justify-end">
          <ExportButtons toast={info} />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Expenses" value={formatCurrency(data.total_expenses || 0)} icon={DollarSign} color="red" />
          <StatCard title="This Month" value={formatCurrency(data.this_month || 0)} icon={TrendingUp} color="amber" />
          <StatCard title="Categories" value={categoryData.length} icon={PieIcon} color="blue" />
          <StatCard title="Avg Monthly" value={formatCurrency(data.avg_monthly || 0)} icon={BarChart3} color="purple" />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card headerTitle="Expenses by Category">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={categoryData} dataKey="amount" nameKey="category" cx="50%" cy="50%" outerRadius={90} paddingAngle={3}>
                    {categoryData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatCurrency(v)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-slate-400 text-sm">No data</div>
            )}
          </Card>
          <Card headerTitle="Monthly Expense Trend">
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(v) => formatCurrency(v)} />
                  <Line type="monotone" dataKey="amount" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444' }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-slate-400 text-sm">No data</div>
            )}
          </Card>
        </div>
        <Card headerTitle="Top Expense Items">
          {topItems.length > 0 ? (
            <div className="space-y-3">
              {topItems.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center justify-center text-sm font-medium">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-slate-800 dark:text-white">{item.description || item.name}</p>
                      <p className="text-xs text-slate-500">{item.category || 'N/A'}</p>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-red-600 dark:text-red-400">{formatCurrency(item.amount || item.total || 0)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400 text-center py-8">No data</p>
          )}
        </Card>
      </ReportTab>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'daily': return renderDailyReport();
      case 'weekly': return renderWeeklyReport();
      case 'monthly': return renderMonthlyReport();
      case 'yearly': return renderYearlyReport();
      case 'occupancy': return renderOccupancyReport();
      case 'revenue': return renderRevenueReport();
      case 'guest': return renderGuestReport();
      case 'expense': return renderExpenseReport();
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Reports</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Generate and view detailed reports</p>
      </div>

      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      <div className="pt-2">
        {renderContent()}
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import api from '../api/axios';
import { BedDouble, Users, CalendarCheck, DollarSign, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function Dashboard() {
  const [roomStats, setRoomStats] = useState(null);
  const [bookingStats, setBookingStats] = useState(null);
  const [paymentStats, setPaymentStats] = useState(null);

  useEffect(() => {
    api.get('/rooms/stats').then((r) => setRoomStats(r.data));
    api.get('/bookings/stats').then((r) => setBookingStats(r.data));
    api.get('/payments/stats').then((r) => setPaymentStats(r.data));
  }, []);

  const stats = [
    { label: 'Total Rooms', value: roomStats?.total ?? '-', icon: BedDouble, color: 'bg-blue-500', detail: `${roomStats?.available ?? 0} available` },
    { label: 'Active Bookings', value: bookingStats?.checkedIn ?? '-', icon: CalendarCheck, color: 'bg-emerald-500', detail: `${bookingStats?.todayCheckins ?? 0} check-ins today` },
    { label: 'Total Guests', value: bookingStats?.total ?? '-', icon: Users, color: 'bg-amber-500', detail: `${bookingStats?.confirmed ?? 0} upcoming` },
    { label: 'Revenue', value: `$${(paymentStats?.total ?? 0).toLocaleString()}`, icon: DollarSign, color: 'bg-purple-500', detail: `$${(paymentStats?.today ?? 0).toLocaleString()} today` },
  ];

  const roomStatusData = roomStats
    ? [
        { name: 'Available', value: roomStats.available },
        { name: 'Occupied', value: roomStats.occupied },
        { name: 'Maintenance', value: roomStats.maintenance },
        { name: 'Reserved', value: roomStats.reserved },
      ].filter((d) => d.value > 0)
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 text-sm">Overview of your hotel operations</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className={`${s.color} p-2.5 rounded-lg`}>
                <s.icon className="w-5 h-5 text-white" />
              </div>
              <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">{s.detail}</span>
            </div>
            <div className="text-2xl font-bold text-slate-800">{s.value}</div>
            <div className="text-sm text-slate-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-semibold text-slate-800 mb-4">Room Occupancy</h3>
          {roomStatusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={roomStatusData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value">
                  {roomStatusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-400">Loading...</div>
          )}
          <div className="flex flex-wrap gap-3 mt-2 justify-center">
            {roomStatusData.map((d, i) => (
              <div key={d.name} className="flex items-center gap-1.5 text-xs text-slate-600">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                {d.name}: {d.value}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-semibold text-slate-800 mb-4">Room Types</h3>
          {roomStats?.byType ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={roomStats.byType.map((t) => ({ name: t.room_type, count: parseInt(t.count), avgPrice: parseFloat(t.avg_price) }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-400">Loading...</div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
        <h3 className="font-semibold text-slate-800 mb-4">Booking Status Overview</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: 'Total', value: bookingStats?.total, color: 'text-slate-800' },
            { label: 'Confirmed', value: bookingStats?.confirmed, color: 'text-blue-600' },
            { label: 'Checked In', value: bookingStats?.checkedIn, color: 'text-emerald-600' },
            { label: 'Checked Out', value: bookingStats?.checkedOut, color: 'text-slate-500' },
            { label: 'Cancelled', value: bookingStats?.cancelled, color: 'text-red-500' },
          ].map((s) => (
            <div key={s.label} className="text-center p-4 bg-slate-50 rounded-lg">
              <div className={`text-2xl font-bold ${s.color}`}>{s.value ?? '-'}</div>
              <div className="text-xs text-slate-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

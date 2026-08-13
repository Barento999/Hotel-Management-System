import { useState, useEffect, useMemo } from 'react';
import { Plus, TrendingUp, Edit2, Trash2, DollarSign, BarChart3 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import revenueService from '../../services/revenueService';
import StatCard from '../../components/ui/StatCard';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import { useToast } from '../../components/ui/Toast';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';

const REVENUE_CATEGORIES = [
  { value: 'Room Service', label: 'Room Service' },
  { value: 'Restaurant', label: 'Restaurant' },
  { value: 'Spa', label: 'Spa' },
  { value: 'Events', label: 'Events' },
  { value: 'Other', label: 'Other' },
];

const CATEGORY_BADGE = {
  'Room Service': 'info',
  Restaurant: 'success',
  Spa: 'purple',
  Events: 'warning',
  Other: 'default',
};

const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#64748b'];

const EMPTY_FORM = {
  description: '',
  amount: '',
  category: '',
  date: new Date().toISOString().split('T')[0],
};

export default function Revenue() {
  const { can } = useAuth();
  const { success, error: showError } = useToast();
  const [revenues, setRevenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRevenue, setEditingRevenue] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [revRes, statsRes] = await Promise.all([
        revenueService.getAll(),
        revenueService.getStats().catch(() => null),
      ]);
      setRevenues(revRes.data?.revenues || revRes.data || []);
      setStats(statsRes?.data || null);
    } catch {
      showError('Failed to load revenue data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalRevenue = stats?.total_revenue || stats?.total || revenues.reduce((s, r) => s + Number(r.amount || 0), 0);
  const thisMonthRevenue = stats?.monthly_revenue || stats?.this_month || revenues
    .filter((r) => {
      const d = new Date(r.date || r.created_at);
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((s, r) => s + Number(r.amount || 0), 0);

  const prevMonthRevenue = revenues
    .filter((r) => {
      const d = new Date(r.date || r.created_at);
      const now = new Date();
      const prevMonth = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
      const prevYear = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
      return d.getMonth() === prevMonth && d.getFullYear() === prevYear;
    })
    .reduce((s, r) => s + Number(r.amount || 0), 0);

  const growth = prevMonthRevenue > 0 ? ((thisMonthRevenue - prevMonthRevenue) / prevMonthRevenue * 100).toFixed(1) : 0;
  const totalExpenses = useMemo(() => revenues.reduce((s, r) => s + Number(r.expenses || 0), 0), [revenues]);
  const netProfit = totalRevenue - totalExpenses;

  const monthlyTrend = useMemo(() => {
    const map = {};
    revenues.forEach((r) => {
      const d = new Date(r.date || r.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      map[key] = (map[key] || 0) + Number(r.amount || 0);
    });
    return Object.entries(map)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-12)
      .map(([month, value]) => ({ month, value }));
  }, [revenues]);

  const categoryTotals = useMemo(() => {
    const map = {};
    revenues.forEach((r) => {
      const cat = r.category || 'Other';
      map[cat] = (map[cat] || 0) + Number(r.amount || 0);
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [revenues]);

  const openAddModal = () => {
    setEditingRevenue(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (revenue) => {
    setEditingRevenue(revenue);
    setForm({
      description: revenue.description || '',
      amount: revenue.amount || '',
      category: revenue.category || '',
      date: (revenue.date || revenue.created_at || '').split('T')[0],
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.description || !form.amount || !form.category) {
      showError('Please fill in all required fields');
      return;
    }
    try {
      setSaving(true);
      const payload = { ...form, amount: Number(form.amount) };
      if (editingRevenue) {
        await revenueService.create({ ...payload, id: editingRevenue.id });
        success('Revenue updated successfully');
      } else {
        await revenueService.create(payload);
        success('Revenue added successfully');
      }
      setModalOpen(false);
      fetchData();
    } catch {
      showError('Failed to save revenue');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (revenue) => {
    if (!confirm('Are you sure you want to delete this revenue entry?')) return;
    try {
      await revenueService.create({ id: revenue.id, _delete: true });
      success('Revenue entry deleted');
      fetchData();
    } catch {
      showError('Failed to delete revenue');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-800 dark:text-white">Revenue</h1>
          <p className="text-sm text-navy-500 dark:text-navy-400">Track and manage revenue streams</p>
        </div>
        {can('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT') && (
          <Button leftIcon={Plus} onClick={openAddModal}>
            Add Revenue
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Revenue" value={formatCurrency(totalRevenue)} icon={DollarSign} color="emerald" />
        <StatCard title="This Month" value={formatCurrency(thisMonthRevenue)} icon={TrendingUp} color="blue" />
        <StatCard
          title="Growth"
          value={`${Number(growth) >= 0 ? '+' : ''}${growth}%`}
          icon={TrendingUp}
          color={Number(growth) >= 0 ? 'emerald' : 'red'}
          trend={Number(growth) >= 0 ? 'up' : 'down'}
        />
        <StatCard title="Net Profit" value={formatCurrency(netProfit)} icon={BarChart3} color="purple" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card headerTitle="Monthly Revenue Trend">
          {monthlyTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={monthlyTrend}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} fill="url(#revenueGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-navy-400 text-sm">No data</div>
          )}
        </Card>
        <Card headerTitle="Revenue by Category">
          {categoryTotals.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryTotals}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                >
                  {categoryTotals.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-navy-400 text-sm">No data</div>
          )}
        </Card>
      </div>

      <Card headerTitle="Revenue Entries">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 bg-cream-100 dark:bg-navy-800 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : revenues.length === 0 ? (
          <EmptyState icon={TrendingUp} title="No revenue entries" description="Record your first revenue entry to get started" />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-cream-200 dark:border-navy-700">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-cream-50 dark:bg-navy-800/50 border-b border-cream-200 dark:border-navy-700">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase">Date</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase">Description</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase">Category</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-navy-500 uppercase">Amount</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase">Recorded By</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-navy-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200 dark:divide-navy-700">
                {revenues.map((rev) => (
                  <tr key={rev.id} className="hover:bg-cream-50 dark:hover:bg-navy-800/50 transition-colors">
                    <td className="px-4 py-3 text-sm text-navy-600 dark:text-navy-400">
                      {formatDate(rev.date || rev.created_at)}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-navy-800 dark:text-white">
                      {rev.description}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={CATEGORY_BADGE[rev.category] || 'default'} size="sm">
                        {rev.category}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-right text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(rev.amount)}
                    </td>
                    <td className="px-4 py-3 text-sm text-navy-600 dark:text-navy-400">
                      {rev.recorded_by || rev.user?.full_name || 'System'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {can('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT') && (
                          <button
                            onClick={() => openEditModal(rev)}
                            className="p-1.5 rounded-lg text-navy-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                          >
                            <Edit2 size={16} />
                          </button>
                        )}
                        {can('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT') && (
                          <button
                            onClick={() => handleDelete(rev)}
                            className="p-1.5 rounded-lg text-navy-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingRevenue ? 'Edit Revenue' : 'Add Revenue'}
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} loading={saving}>
              {editingRevenue ? 'Update' : 'Add Revenue'}
            </Button>
          </>
        }
      >
        <div className="grid gap-4">
          <Input
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Enter revenue description"
            required
          />
          <Input
            label="Amount"
            type="number"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            placeholder="0.00"
            required
          />
          <Select
            label="Category"
            options={REVENUE_CATEGORIES}
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            placeholder="Select category"
            required
          />
          <Input
            label="Date"
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            required
          />
        </div>
      </Modal>
    </div>
  );
}

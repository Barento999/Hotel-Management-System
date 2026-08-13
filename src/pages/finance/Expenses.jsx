import { useState, useEffect, useMemo } from 'react';
import { Plus, ReceiptText, Edit2, Trash2, Upload, BarChart3, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import expenseService from '../../services/expenseService';
import StatCard from '../../components/ui/StatCard';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import Pagination from '../../components/ui/Pagination';
import SearchInput from '../../components/ui/SearchInput';
import DatePicker from '../../components/ui/DatePicker';
import FilterDropdown from '../../components/ui/FilterDropdown';
import EmptyState from '../../components/ui/EmptyState';
import Card from '../../components/ui/Card';
import { useToast } from '../../components/ui/Toast';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { usePagination } from '../../hooks/usePagination';
import { useAuth } from '../../context/AuthContext';

const EXPENSE_CATEGORIES = [
  { value: 'Maintenance', label: 'Maintenance' },
  { value: 'Supplies', label: 'Supplies' },
  { value: 'Utilities', label: 'Utilities' },
  { value: 'Salaries', label: 'Salaries' },
  { value: 'Marketing', label: 'Marketing' },
  { value: 'Food & Beverage', label: 'Food & Beverage' },
  { value: 'Other', label: 'Other' },
];

const CATEGORY_BADGE = {
  Maintenance: 'warning',
  Supplies: 'info',
  Utilities: 'purple',
  Salaries: 'success',
  Marketing: 'info',
  'Food & Beverage': 'warning',
  Other: 'default',
};

const EMPTY_FORM = {
  description: '',
  amount: '',
  category: '',
  date: new Date().toISOString().split('T')[0],
  notes: '',
};

const CHART_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#64748b'];

export default function Expenses() {
  const { can } = useAuth();
  const { success, error: showError } = useToast();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (categoryFilter) params.category = categoryFilter;
      if (dateFrom) params.date_from = dateFrom;
      if (dateTo) params.date_to = dateTo;
      const [expRes, statsRes] = await Promise.all([
        expenseService.getAll(params),
        expenseService.getStats(params).catch(() => null),
      ]);
      setExpenses(expRes.data?.expenses || expRes.data || []);
      setStats(statsRes?.data || null);
    } catch {
      showError('Failed to load expenses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, categoryFilter, dateFrom, dateTo]);

  const filteredExpenses = useMemo(() => {
    let list = [...expenses];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (e) =>
          (e.description || '').toLowerCase().includes(q) ||
          (e.category || '').toLowerCase().includes(q)
      );
    }
    if (categoryFilter) {
      list = list.filter((e) => e.category === categoryFilter);
    }
    return list;
  }, [expenses, search, categoryFilter]);

  const {
    page,
    totalPages,
    goToPage,
    offset,
    limit,
  } = usePagination({ totalItems: filteredExpenses.length, limit: 10 });

  const pagedExpenses = filteredExpenses.slice(offset, offset + limit);

  const totalExpenses = stats?.total || expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const thisMonthExpenses = stats?.this_month || expenses
    .filter((e) => {
      const d = new Date(e.date || e.created_at);
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((s, e) => s + Number(e.amount || 0), 0);
  const avgExpense = expenses.length > 0 ? totalExpenses / expenses.length : 0;
  const categoryTotals = useMemo(() => {
    const map = {};
    expenses.forEach((e) => {
      const cat = e.category || 'Other';
      map[cat] = (map[cat] || 0) + Number(e.amount || 0);
    });
    return map;
  }, [expenses]);
  const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];

  const chartData = useMemo(() => {
    return Object.entries(categoryTotals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [categoryTotals]);

  const monthlyTrend = useMemo(() => {
    const map = {};
    expenses.forEach((e) => {
      const d = new Date(e.date || e.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      map[key] = (map[key] || 0) + Number(e.amount || 0);
    });
    return Object.entries(map)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-12)
      .map(([month, value]) => ({ month, value }));
  }, [expenses]);

  const openAddModal = () => {
    setEditingExpense(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (expense) => {
    setEditingExpense(expense);
    setForm({
      description: expense.description || '',
      amount: expense.amount || '',
      category: expense.category || '',
      date: (expense.date || expense.created_at || '').split('T')[0],
      notes: expense.notes || '',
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
      const payload = {
        ...form,
        amount: Number(form.amount),
      };
      if (editingExpense) {
        await expenseService.create({ ...payload, id: editingExpense.id });
        success('Expense updated successfully');
      } else {
        await expenseService.create(payload);
        success('Expense added successfully');
      }
      setModalOpen(false);
      fetchData();
    } catch {
      showError('Failed to save expense');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (expense) => {
    if (!confirm('Are you sure you want to delete this expense?')) return;
    try {
      await expenseService.create({ id: expense.id, _delete: true });
      success('Expense deleted');
      fetchData();
    } catch {
      showError('Failed to delete expense');
    }
  };

  const categoryOptions = EXPENSE_CATEGORIES.map((c) => ({ value: c.value, label: c.label }));
  const categoryFilterOptions = [{ value: '', label: 'All Categories' }, ...EXPENSE_CATEGORIES.map((c) => ({ value: c.value, label: c.label }))];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-800 dark:text-white">Expenses</h1>
          <p className="text-sm text-navy-500 dark:text-navy-400">Track and manage all expenses</p>
        </div>
        {can('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT') && (
          <Button leftIcon={Plus} onClick={openAddModal}>
            Add Expense
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Expenses" value={formatCurrency(totalExpenses)} icon={ReceiptText} color="red" />
        <StatCard title="This Month" value={formatCurrency(thisMonthExpenses)} icon={TrendingUp} color="amber" />
        <StatCard title="Average" value={formatCurrency(avgExpense)} icon={BarChart3} color="blue" />
        <StatCard
          title="Top Category"
          value={topCategory ? topCategory[0] : 'N/A'}
          icon={BarChart3}
          color="purple"
          detail={topCategory ? formatCurrency(topCategory[1]) : ''}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card headerTitle="Expenses by Category">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {chartData.map((_, i) => (
                    <rect key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-navy-400 text-sm">No data</div>
          )}
        </Card>
        <Card headerTitle="Monthly Trend">
          {monthlyTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6' }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-navy-400 text-sm">No data</div>
          )}
        </Card>
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <SearchInput value={search} onChange={setSearch} placeholder="Search expenses..." className="w-64" />
          <FilterDropdown
            label="Category"
            options={categoryFilterOptions}
            value={categoryFilter}
            onChange={setCategoryFilter}
          />
          <DatePicker value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-40" />
          <DatePicker value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-40" />
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 bg-cream-100 dark:bg-navy-800 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : pagedExpenses.length === 0 ? (
          <EmptyState icon={ReceiptText} title="No expenses found" description="Record your first expense to get started" />
        ) : (
          <>
            <div className="overflow-x-auto rounded-xl border border-cream-200 dark:border-navy-700">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-cream-50 dark:bg-navy-800/50 border-b border-cream-200 dark:border-navy-700">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase">Date</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase">Description</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase">Category</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-navy-500 uppercase">Amount</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase">Recorded By</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase">Receipt</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-navy-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-200 dark:divide-navy-700">
                  {pagedExpenses.map((expense) => (
                    <tr key={expense.id} className="hover:bg-cream-50 dark:hover:bg-navy-800/50 transition-colors">
                      <td className="px-4 py-3 text-sm text-navy-600 dark:text-navy-400">
                        {formatDate(expense.date || expense.created_at)}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-navy-800 dark:text-white">
                        {expense.description}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={CATEGORY_BADGE[expense.category] || 'default'} size="sm">
                          {expense.category}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-right text-red-600 dark:text-red-400">
                        {formatCurrency(expense.amount)}
                      </td>
                      <td className="px-4 py-3 text-sm text-navy-600 dark:text-navy-400">
                        {expense.recorded_by || expense.user?.full_name || 'System'}
                      </td>
                      <td className="px-4 py-3 text-sm text-navy-600 dark:text-navy-400">
                        {expense.receipt ? (
                          <a
                            href={expense.receipt}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 dark:text-blue-400"
                          >
                            <Upload size={14} /> View
                          </a>
                        ) : (
                          <span className="text-navy-400">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {can('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT') && (
                            <button
                              onClick={() => openEditModal(expense)}
                              className="p-1.5 rounded-lg text-navy-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                            >
                              <Edit2 size={16} />
                            </button>
                          )}
                          {can('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT') && (
                            <button
                              onClick={() => handleDelete(expense)}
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
            <div className="mt-4">
              <Pagination currentPage={page} totalPages={totalPages} onPageChange={goToPage} />
            </div>
          </>
        )}
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingExpense ? 'Edit Expense' : 'Add Expense'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} loading={saving}>
              {editingExpense ? 'Update' : 'Add Expense'}
            </Button>
          </>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Enter expense description"
            required
            className="md:col-span-2"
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
            options={categoryOptions}
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            placeholder="Select category"
            required
          />
          <DatePicker
            label="Date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            required
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-navy-700 dark:text-cream-300">Receipt</label>
            <div className="flex items-center gap-2">
              <input
                type="file"
                accept="image/*,.pdf"
                className="text-sm text-navy-600 dark:text-navy-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-600 dark:file:bg-blue-900/30 dark:file:text-blue-400 hover:file:bg-blue-100"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <label className="text-sm font-medium text-navy-700 dark:text-cream-300">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={3}
              placeholder="Additional notes (optional)"
              className="w-full px-3 py-2 text-sm rounded-lg border border-cream-300 hover:border-navy-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-navy-800 dark:text-cream-100 dark:border-navy-600 dark:hover:border-navy-500 dark:focus:border-blue-400 transition-all duration-200"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}

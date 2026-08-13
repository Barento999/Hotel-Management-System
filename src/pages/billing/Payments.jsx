import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Plus, CreditCard, DollarSign, TrendingUp, Clock,
  Banknote, Smartphone, Building2, Globe, RefreshCw
} from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import Modal from '../../components/ui/Modal.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Badge from '../../components/ui/Badge.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import SearchInput from '../../components/ui/SearchInput.jsx';
import FilterDropdown from '../../components/ui/FilterDropdown.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import { formatDate, formatCurrency } from '../../utils/helpers.js';
import paymentService from '../../services/paymentService.js';
import bookingService from '../../services/bookingService.js';
import { useAuth } from '../../context/AuthContext';

const PAYMENT_STATUS_BADGE = {
  COMPLETED: 'success',
  PENDING: 'warning',
  FAILED: 'danger',
  REFUNDED: 'purple',
};

const PAYMENT_METHOD_OPTIONS = [
  { value: 'CASH', label: 'Cash' },
  { value: 'CREDIT_CARD', label: 'Credit Card' },
  { value: 'DEBIT_CARD', label: 'Debit Card' },
  { value: 'MOBILE_MONEY', label: 'Mobile Money' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
  { value: 'PAYPAL', label: 'PayPal' },
  { value: 'STRIPE', label: 'Stripe' },
];

const PAYMENT_STATUS_FILTER = [
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'FAILED', label: 'Failed' },
  { value: 'REFUNDED', label: 'Refunded' },
];

const METHOD_ICONS = {
  CASH: Banknote,
  CREDIT_CARD: CreditCard,
  DEBIT_CARD: CreditCard,
  MOBILE_MONEY: Smartphone,
  BANK_TRANSFER: Building2,
  PAYPAL: Globe,
  STRIPE: Globe,
};

const METHOD_COLORS = {
  CASH: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
  CREDIT_CARD: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
  DEBIT_CARD: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400',
  MOBILE_MONEY: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
  BANK_TRANSFER: 'bg-cyan-100 text-cyan-600 dark:bg-cyan-900/30 dark:text-cyan-400',
  PAYPAL: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
  STRIPE: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
};

const emptyPaymentForm = {
  booking_id: '',
  amount: '',
  payment_method: 'CASH',
  reference_number: '',
  notes: '',
};

export default function Payments() {
  const { can } = useAuth();
  const toast = useToast();

  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterMethod, setFilterMethod] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const [showRecordModal, setShowRecordModal] = useState(false);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [form, setForm] = useState(emptyPaymentForm);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (filterStatus) params.status = filterStatus;
      if (filterMethod) params.method = filterMethod;
      const res = await paymentService.getAll(params);
      setPayments(Array.isArray(res.data) ? res.data : res.data?.payments || []);
    } catch {
      toast.error('Failed to load payments');
    } finally {
      setLoading(false);
    }
  }, [search, filterStatus, filterMethod]);

  const fetchStats = useCallback(async () => {
    try {
      const res = await paymentService.getStats();
      setStats(res.data?.stats || res.data);
    } catch {
      /* silent */
    }
  }, []);

  const fetchBookings = useCallback(async () => {
    try {
      const res = await bookingService.getAll({ status: 'CONFIRMED,CHECKED_IN,PENDING' });
      setBookings(Array.isArray(res.data) ? res.data : res.data?.bookings || []);
    } catch {
      /* silent */
    }
  }, []);

  useEffect(() => {
    fetchPayments();
    fetchStats();
  }, [fetchPayments, fetchStats]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterStatus, filterMethod, perPage]);

  const computedStats = useMemo(() => {
    const totalRevenue = payments
      .filter((p) => p.status === 'COMPLETED')
      .reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);

    const today = new Date().toISOString().split('T')[0];
    const todayRevenue = payments
      .filter((p) => p.status === 'COMPLETED' && p.created_at?.startsWith(today))
      .reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);

    const pendingCount = payments.filter((p) => p.status === 'PENDING').length;
    const totalTransactions = payments.length;

    return {
      totalRevenue: stats?.total_revenue || totalRevenue,
      todayRevenue: stats?.today_revenue || todayRevenue,
      pendingPayments: stats?.pending_payments || pendingCount,
      totalTransactions: stats?.total_transactions || totalTransactions,
    };
  }, [payments, stats]);

  const methodBreakdown = useMemo(() => {
    const breakdown = {};
    PAYMENT_METHOD_OPTIONS.forEach((m) => {
      breakdown[m.value] = 0;
    });
    payments
      .filter((p) => p.status === 'COMPLETED')
      .forEach((p) => {
        const method = p.payment_method || 'CASH';
        breakdown[method] = (breakdown[method] || 0) + parseFloat(p.amount || 0);
      });
    return breakdown;
  }, [payments]);

  const filteredPayments = useMemo(() => {
    let result = [...payments];
    if (filterStatus) {
      result = result.filter((p) => p.status === filterStatus);
    }
    if (filterMethod) {
      result = result.filter((p) => p.payment_method === filterMethod);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.reference_number?.toLowerCase().includes(q) ||
          p.guest_name?.toLowerCase().includes(q) ||
          p.booking_number?.toLowerCase().includes(q) ||
          String(p.id).includes(q)
      );
    }
    return result;
  }, [payments, filterStatus, filterMethod, search]);

  const totalPages = Math.max(1, Math.ceil(filteredPayments.length / perPage));
  const paginatedPayments = filteredPayments.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const openRecord = () => {
    setForm(emptyPaymentForm);
    setShowRecordModal(true);
    fetchBookings();
  };

  const openRefund = (payment) => {
    setSelectedPayment(payment);
    setRefundAmount(String(payment.amount || ''));
    setRefundReason('');
    setShowRefundModal(true);
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!form.booking_id) {
      toast.error('Please select a booking');
      return;
    }
    if (!form.amount || parseFloat(form.amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setSubmitting(true);
    try {
      await paymentService.create({
        booking_id: form.booking_id,
        amount: parseFloat(form.amount),
        payment_method: form.payment_method,
        reference_number: form.reference_number.trim() || null,
        notes: form.notes.trim() || null,
      });
      toast.success('Payment recorded successfully');
      setShowRecordModal(false);
      fetchPayments();
      fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to record payment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefund = async (e) => {
    e.preventDefault();
    if (!refundAmount || parseFloat(refundAmount) <= 0) {
      toast.error('Please enter a valid refund amount');
      return;
    }
    if (parseFloat(refundAmount) > parseFloat(selectedPayment?.amount || 0)) {
      toast.error('Refund amount cannot exceed original payment');
      return;
    }

    setSubmitting(true);
    try {
      await paymentService.refund(selectedPayment.id, {
        amount: parseFloat(refundAmount),
        reason: refundReason.trim() || null,
      });
      toast.success('Refund processed successfully');
      setShowRefundModal(false);
      fetchPayments();
      fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to process refund');
    } finally {
      setSubmitting(false);
    }
  };

  const tableColumns = [
    {
      key: 'id',
      label: 'Payment #',
      sortable: true,
      render: (val) => (
        <span className="font-semibold text-blue-600 dark:text-blue-400">
          PAY-{String(val).padStart(4, '0')}
        </span>
      ),
    },
    {
      key: 'guest_name',
      label: 'Guest',
      sortable: true,
      render: (val, row) => (
        <span className="font-medium">{val || row.customer?.full_name || '-'}</span>
      ),
    },
    {
      key: 'room_number',
      label: 'Room',
      sortable: true,
      render: (val, row) => val || row.room?.room_number || '-',
    },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      render: (val) => <span className="font-bold text-navy-900 dark:text-cream-100">{formatCurrency(val)}</span>,
    },
    {
      key: 'payment_method',
      label: 'Method',
      sortable: true,
      render: (val) => {
        const Icon = METHOD_ICONS[val] || CreditCard;
        return (
          <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-md ${METHOD_COLORS[val] || METHOD_COLORS.CASH}`}>
              <Icon size={14} />
            </div>
            <span className="text-sm">{val?.replace(/_/g, ' ') || '-'}</span>
          </div>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (val) => (
        <Badge variant={PAYMENT_STATUS_BADGE[val] || 'default'} dot>
          {val}
        </Badge>
      ),
    },
    {
      key: 'created_at',
      label: 'Date',
      sortable: true,
      render: (val) => formatDate(val),
    },
    {
      key: 'actions',
      label: 'Actions',
      width: 'w-24',
      render: (_, row) => (
        <div className="flex items-center gap-1">
          {row.status === 'COMPLETED' && can('SUPER_ADMIN', 'CASHIER') && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => openRefund(row)}
              title="Refund"
              className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              <RefreshCw size={14} />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-cream-100">Payments</h1>
          <p className="text-navy-500 dark:text-navy-400 text-sm mt-1">Track and manage all transactions</p>
        </div>
        {can('SUPER_ADMIN', 'RECEPTIONIST', 'CASHIER') && (
          <Button leftIcon={Plus} onClick={openRecord}>
            Record Payment
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(computedStats.totalRevenue)}
          icon={DollarSign}
          color="emerald"
        />
        <StatCard
          title="Today's Revenue"
          value={formatCurrency(computedStats.todayRevenue)}
          icon={TrendingUp}
          color="blue"
        />
        <StatCard
          title="Pending Payments"
          value={computedStats.pendingPayments}
          icon={Clock}
          color="amber"
        />
        <StatCard
          title="Total Transactions"
          value={computedStats.totalTransactions}
          icon={CreditCard}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {PAYMENT_METHOD_OPTIONS.map((method) => {
          const Icon = METHOD_ICONS[method.value] || CreditCard;
          return (
            <div
              key={method.value}
              className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 p-4 text-center"
            >
              <div className={`inline-flex p-2 rounded-lg mb-2 ${METHOD_COLORS[method.value] || METHOD_COLORS.CASH}`}>
                <Icon size={18} />
              </div>
              <p className="text-xs text-navy-500 dark:text-navy-400">{method.label}</p>
              <p className="text-sm font-bold text-navy-900 dark:text-cream-100 mt-0.5">
                {formatCurrency(methodBreakdown[method.value] || 0)}
              </p>
            </div>
          );
        })}
      </div>

      <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by payment #, guest, or reference..."
            className="flex-1 min-w-0"
          />
          <FilterDropdown
            label="Status"
            options={PAYMENT_STATUS_FILTER}
            value={filterStatus}
            onChange={setFilterStatus}
            placeholder="All Status"
          />
          <FilterDropdown
            label="Method"
            options={PAYMENT_METHOD_OPTIONS}
            value={filterMethod}
            onChange={setFilterMethod}
            placeholder="All Methods"
          />
        </div>
      </div>

      <DataTable
        columns={tableColumns}
        data={paginatedPayments}
        loading={loading}
        emptyIcon={CreditCard}
        emptyTitle="No payments found"
        emptyDescription={
          search || filterStatus || filterMethod
            ? 'Try adjusting your search or filters'
            : 'Record your first payment to get started'
        }
      />

      {filteredPayments.length > 0 && (
        <div className="flex items-center justify-between pt-2">
          <span className="text-sm text-navy-500 dark:text-navy-400">
            {filteredPayments.length} transaction{filteredPayments.length !== 1 ? 's' : ''} found
          </span>
          <div className="flex items-center gap-3">
            <select
              value={perPage}
              onChange={(e) => setPerPage(Number(e.target.value))}
              className="text-sm border border-cream-300 dark:border-navy-600 rounded-lg px-2 py-1 bg-white dark:bg-navy-800 text-navy-700 dark:text-cream-300"
            >
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
            </select>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      )}

      <Modal
        isOpen={showRecordModal}
        onClose={() => setShowRecordModal(false)}
        title="Record Payment"
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowRecordModal(false)}>Cancel</Button>
            <Button onClick={handleRecordPayment} loading={submitting}>
              Record Payment
            </Button>
          </>
        }
      >
        <form onSubmit={handleRecordPayment} className="space-y-5">
          <Select
            label="Booking"
            options={bookings.map((b) => ({
              value: b.id,
              label: `${b.booking_number || `BK-${String(b.id).padStart(4, '0')}`} - ${b.guest_name || b.customer?.full_name || 'Guest'} (${formatCurrency(b.total_amount)})`,
            }))}
            value={form.booking_id}
            onChange={(e) => setForm({ ...form, booking_id: e.target.value })}
            placeholder="Select a booking"
            required
          />
          <Input
            label="Amount ($)"
            type="number"
            step="0.01"
            min="0.01"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            placeholder="0.00"
            required
          />
          <Select
            label="Payment Method"
            options={PAYMENT_METHOD_OPTIONS}
            value={form.payment_method}
            onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
          />
          <Input
            label="Reference Number"
            value={form.reference_number}
            onChange={(e) => setForm({ ...form, reference_number: e.target.value })}
            placeholder="Transaction reference (optional)"
          />
          <div>
            <label className="block text-sm font-medium text-navy-700 dark:text-cream-300 mb-1.5">
              Notes
            </label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={3}
              placeholder="Payment notes (optional)..."
              className="w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 bg-white text-navy-900 placeholder-navy-400 border-cream-300 hover:border-navy-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-navy-800 dark:text-cream-100 dark:placeholder-navy-500 dark:border-navy-600 dark:hover:border-navy-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20"
            />
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={showRefundModal}
        onClose={() => setShowRefundModal(false)}
        title="Process Refund"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowRefundModal(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleRefund} loading={submitting}>
              Process Refund
            </Button>
          </>
        }
      >
        {selectedPayment && (
          <form onSubmit={handleRefund} className="space-y-4">
            <div className="p-3 rounded-lg bg-cream-50 dark:bg-navy-800/50 border border-cream-200 dark:border-navy-700">
              <div className="flex items-center justify-between">
                <span className="text-sm text-navy-500 dark:text-navy-400">Original Payment</span>
                <span className="font-bold text-navy-900 dark:text-cream-100">
                  {formatCurrency(selectedPayment.amount)}
                </span>
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-sm text-navy-500 dark:text-navy-400">Method</span>
                <span className="text-sm text-navy-700 dark:text-cream-300">
                  {selectedPayment.payment_method?.replace(/_/g, ' ')}
                </span>
              </div>
            </div>
            <Input
              label="Refund Amount ($)"
              type="number"
              step="0.01"
              min="0.01"
              max={selectedPayment.amount}
              value={refundAmount}
              onChange={(e) => setRefundAmount(e.target.value)}
              required
            />
            <div>
              <label className="block text-sm font-medium text-navy-700 dark:text-cream-300 mb-1.5">
                Reason
              </label>
              <textarea
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                rows={3}
                placeholder="Reason for refund..."
                className="w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 bg-white text-navy-900 placeholder-navy-400 border-cream-300 hover:border-navy-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-navy-800 dark:text-cream-100 dark:placeholder-navy-500 dark:border-navy-600 dark:hover:border-navy-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20"
              />
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

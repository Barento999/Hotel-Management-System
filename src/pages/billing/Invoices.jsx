import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus, FileText, Eye, Download, Send, Edit2, Trash2, DollarSign,
  CheckCircle, Clock, AlertCircle,
} from 'lucide-react';
import invoiceService from '../../services/invoiceService';
import bookingService from '../../services/bookingService';
import StatCard from '../../components/ui/StatCard';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import Pagination from '../../components/ui/Pagination';
import SearchInput from '../../components/ui/SearchInput';
import EmptyState from '../../components/ui/EmptyState';
import Card from '../../components/ui/Card';
import { useToast } from '../../components/ui/Toast';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { usePagination } from '../../hooks/usePagination';
import { useAuth } from '../../context/AuthContext';

const STATUS_CONFIG = {
  DRAFT: { variant: 'default', label: 'Draft' },
  SENT: { variant: 'info', label: 'Sent' },
  PAID: { variant: 'success', label: 'Paid' },
  VOID: { variant: 'danger', label: 'Void' },
  UNPAID: { variant: 'warning', label: 'Unpaid' },
};

const EMPTY_LINE_ITEM = { description: '', quantity: 1, unit_price: 0 };
const EMPTY_FORM = { booking_id: '', line_items: [{ ...EMPTY_LINE_ITEM }], tax_rate: 10, discount: 0 };

export default function Invoices() {
  const { can } = useAuth();
  const { success, error: showError, info } = useToast();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [bookings, setBookings] = useState([]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [invRes, bookRes] = await Promise.all([
        invoiceService.getAll(),
        bookingService.getAll().catch(() => ({ data: [] })),
      ]);
      setInvoices(invRes.data?.invoices || invRes.data || []);
      setBookings(bookRes.data?.bookings || bookRes.data || []);
    } catch {
      showError('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredInvoices = useMemo(() => {
    if (!search) return invoices;
    const q = search.toLowerCase();
    return invoices.filter(
      (inv) =>
        (inv.invoice_number || '').toLowerCase().includes(q) ||
        (inv.customer?.full_name || inv.guest_name || '').toLowerCase().includes(q)
    );
  }, [invoices, search]);

  const {
    page,
    totalPages,
    goToPage,
    offset,
    limit,
  } = usePagination({ totalItems: filteredInvoices.length, limit: 10 });

  const pagedInvoices = filteredInvoices.slice(offset, offset + limit);

  const stats = useMemo(() => {
    const total = invoices.length;
    const paid = invoices.filter((i) => i.status === 'PAID').length;
    const pending = invoices.filter((i) => i.status === 'UNPAID' || i.status === 'SENT' || i.status === 'DRAFT').length;
    const overdue = invoices.filter((i) => {
      if (i.status === 'PAID' || i.status === 'VOID') return false;
      if (i.due_date) return new Date(i.due_date) < new Date();
      return false;
    }).length;
    return { total, paid, pending, overdue };
  }, [invoices]);

  const invoiceSubtotal = useMemo(() => {
    return form.line_items.reduce((sum, item) => sum + (Number(item.quantity) * Number(item.unit_price)), 0);
  }, [form.line_items]);

  const invoiceTax = invoiceSubtotal * (Number(form.tax_rate) / 100);
  const invoiceDiscount = Number(form.discount) || 0;
  const invoiceTotal = invoiceSubtotal + invoiceTax - invoiceDiscount;

  const addLineItem = () => {
    setForm({ ...form, line_items: [...form.line_items, { ...EMPTY_LINE_ITEM }] });
  };

  const removeLineItem = (index) => {
    if (form.line_items.length <= 1) return;
    setForm({ ...form, line_items: form.line_items.filter((_, i) => i !== index) });
  };

  const updateLineItem = (index, field, value) => {
    const updated = [...form.line_items];
    updated[index] = { ...updated[index], [field]: value };
    setForm({ ...form, line_items: updated });
  };

  const handleSave = async () => {
    if (!form.line_items.length || form.line_items.every((i) => !i.description)) {
      showError('Please add at least one line item');
      return;
    }
    try {
      setSaving(true);
      const payload = {
        booking_id: form.booking_id || undefined,
        line_items: form.line_items.filter((i) => i.description),
        tax_rate: Number(form.tax_rate),
        discount: Number(form.discount),
        total: invoiceTotal,
      };
      await invoiceService.create(payload);
      success('Invoice created successfully');
      setModalOpen(false);
      setForm(EMPTY_FORM);
      fetchData();
    } catch {
      showError('Failed to create invoice');
    } finally {
      setSaving(false);
    }
  };

  const handleSend = async (invoice) => {
    try {
      await invoiceService.update(invoice.id, { status: 'SENT' });
      success('Invoice sent');
      fetchData();
    } catch {
      showError('Failed to send invoice');
    }
  };

  const handleDownloadPDF = async (invoice) => {
    try {
      info('Preparing PDF download...');
      await invoiceService.downloadPDF(invoice.id);
    } catch {
      showError('Failed to download PDF');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-800 dark:text-white">Invoices</h1>
          <p className="text-sm text-navy-500 dark:text-navy-400">Manage guest invoices and billing</p>
        </div>
        {can('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST', 'CASHIER') && (
          <Button leftIcon={Plus} onClick={() => { setForm(EMPTY_FORM); setModalOpen(true); }}>
            Create Invoice
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Invoices" value={stats.total} icon={FileText} color="blue" />
        <StatCard title="Paid" value={stats.paid} icon={CheckCircle} color="emerald" />
        <StatCard title="Pending" value={stats.pending} icon={Clock} color="amber" />
        <StatCard title="Overdue" value={stats.overdue} icon={AlertCircle} color="red" />
      </div>

      <Card>
        <div className="mb-4">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search invoices..."
            className="w-64"
          />
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 bg-cream-100 dark:bg-navy-800 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : pagedInvoices.length === 0 ? (
          <EmptyState icon={FileText} title="No invoices found" description="Create your first invoice to get started" />
        ) : (
          <>
            <div className="overflow-x-auto rounded-xl border border-cream-200 dark:border-navy-700">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-cream-50 dark:bg-navy-800/50 border-b border-cream-200 dark:border-navy-700">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase">Invoice #</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase">Guest</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-navy-500 uppercase">Amount</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase">Created</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase">Due Date</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-navy-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-200 dark:divide-navy-700">
                  {pagedInvoices.map((inv) => {
                    const statusConf = STATUS_CONFIG[inv.status] || STATUS_CONFIG.DRAFT;
                    return (
                      <tr key={inv.id} className="hover:bg-cream-50 dark:hover:bg-navy-800/50 transition-colors">
                        <td className="px-4 py-3">
                          <Link
                            to={`/invoices/${inv.id}`}
                            className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
                          >
                            #{inv.invoice_number || inv.id}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-sm text-navy-700 dark:text-cream-300">
                          {inv.customer?.full_name || inv.guest_name || 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-right text-navy-800 dark:text-white">
                          {formatCurrency(inv.total || inv.total_amount || 0)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={statusConf.variant} size="sm">
                            {statusConf.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-sm text-navy-600 dark:text-navy-400">
                          {formatDate(inv.created_at)}
                        </td>
                        <td className="px-4 py-3 text-sm text-navy-600 dark:text-navy-400">
                          {inv.due_date ? formatDate(inv.due_date) : '-'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              to={`/invoices/${inv.id}`}
                              className="p-1.5 rounded-lg text-navy-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                              title="View"
                            >
                              <Eye size={16} />
                            </Link>
                            <button
                              onClick={() => handleDownloadPDF(inv)}
                              className="p-1.5 rounded-lg text-navy-400 hover:text-navy-600 hover:bg-cream-100 dark:hover:bg-navy-800 transition-colors"
                              title="Download PDF"
                            >
                              <Download size={16} />
                            </button>
                            {inv.status !== 'PAID' && inv.status !== 'VOID' && can('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT') && (
                              <button
                                onClick={() => handleSend(inv)}
                                className="p-1.5 rounded-lg text-navy-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
                                title="Send"
                              >
                                <Send size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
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
        title="Create Invoice"
        size="xl"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} loading={saving}>Create Invoice</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-navy-700 dark:text-cream-300">Booking (Optional)</label>
            <select
              value={form.booking_id}
              onChange={(e) => setForm({ ...form, booking_id: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border appearance-none transition-all duration-200 bg-white text-navy-900 border-cream-300 hover:border-navy-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-navy-800 dark:text-cream-100 dark:border-navy-600 dark:hover:border-navy-500 dark:focus:border-blue-400"
            >
              <option value="">No booking (manual invoice)</option>
              {bookings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.booking_number || b.id} - {b.customer?.full_name || b.guest_name || 'Guest'}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-navy-700 dark:text-cream-300">Line Items</label>
              <Button size="sm" variant="ghost" leftIcon={Plus} onClick={addLineItem}>Add Item</Button>
            </div>
            <div className="space-y-2">
              {form.line_items.map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Input
                    value={item.description}
                    onChange={(e) => updateLineItem(i, 'description', e.target.value)}
                    placeholder="Description"
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => updateLineItem(i, 'quantity', e.target.value)}
                    placeholder="Qty"
                    className="w-20"
                  />
                  <Input
                    type="number"
                    value={item.unit_price}
                    onChange={(e) => updateLineItem(i, 'unit_price', e.target.value)}
                    placeholder="Unit Price"
                    className="w-28"
                  />
                  <span className="text-sm font-medium text-navy-700 dark:text-cream-300 w-24 text-right">
                    {formatCurrency(Number(item.quantity) * Number(item.unit_price))}
                  </span>
                  <button
                    onClick={() => removeLineItem(i)}
                    className="p-1.5 rounded-lg text-navy-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3 pt-4 border-t border-cream-200 dark:border-navy-700">
            <Input
              label="Tax Rate (%)"
              type="number"
              value={form.tax_rate}
              onChange={(e) => setForm({ ...form, tax_rate: e.target.value })}
            />
            <Input
              label="Discount"
              type="number"
              value={form.discount}
              onChange={(e) => setForm({ ...form, discount: e.target.value })}
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-navy-700 dark:text-cream-300">Total</label>
              <div className="px-3 py-2 text-lg font-bold text-navy-800 dark:text-white bg-cream-50 dark:bg-navy-800 rounded-lg border border-cream-200 dark:border-navy-700">
                {formatCurrency(invoiceTotal)}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-6 text-sm text-navy-600 dark:text-navy-400 pt-2">
            <span>Subtotal: {formatCurrency(invoiceSubtotal)}</span>
            <span>Tax: {formatCurrency(invoiceTax)}</span>
            <span>Discount: -{formatCurrency(invoiceDiscount)}</span>
            <span className="font-bold text-navy-800 dark:text-white">Total: {formatCurrency(invoiceTotal)}</span>
          </div>
        </div>
      </Modal>
    </div>
  );
}

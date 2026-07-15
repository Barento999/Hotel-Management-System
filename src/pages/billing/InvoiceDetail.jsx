import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, FileText, Download, Send, Edit2, CheckCircle,
  Building2, Mail, Phone, MapPin,
} from 'lucide-react';
import invoiceService from '../../services/invoiceService';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { useToast } from '../../components/ui/Toast';
import { formatCurrency, formatDate } from '../../utils/helpers';

const STATUS_CONFIG = {
  DRAFT: { variant: 'default', label: 'Draft' },
  SENT: { variant: 'info', label: 'Sent' },
  PAID: { variant: 'success', label: 'Paid' },
  VOID: { variant: 'danger', label: 'Void' },
  UNPAID: { variant: 'warning', label: 'Unpaid' },
};

export default function InvoiceDetail() {
  const { id } = useParams();
  const { success, error: showError, info } = useToast();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        setLoading(true);
        const res = await invoiceService.getById(id);
        setInvoice(res.data?.invoice || res.data);
      } catch {
        showError('Failed to load invoice');
      } finally {
        setLoading(false);
      }
    };
    fetchInvoice();
  }, [id]);

  const handleDownloadPDF = async () => {
    try {
      info('Preparing PDF download...');
      await invoiceService.downloadPDF(invoice.id);
    } catch {
      showError('Failed to download PDF');
    }
  };

  const handleSend = async () => {
    try {
      await invoiceService.update(invoice.id, { status: 'SENT' });
      success('Invoice sent successfully');
      setInvoice({ ...invoice, status: 'SENT' });
    } catch {
      showError('Failed to send invoice');
    }
  };

  const handleMarkPaid = async () => {
    try {
      await invoiceService.update(invoice.id, { status: 'PAID' });
      success('Invoice marked as paid');
      setInvoice({ ...invoice, status: 'PAID' });
    } catch {
      showError('Failed to update invoice');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="h-8 w-32 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-6 space-y-6">
          <div className="h-20 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
          <div className="h-60 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="max-w-4xl mx-auto text-center py-20">
        <FileText className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
        <p className="text-slate-500 dark:text-slate-400">Invoice not found</p>
        <Link to="/invoices" className="text-blue-600 hover:text-blue-700 text-sm mt-2 inline-block">
          Back to Invoices
        </Link>
      </div>
    );
  }

  const items = invoice.items || invoice.line_items || [];
  const subtotal = invoice.subtotal || items.reduce((s, i) => s + Number(i.total || i.subtotal || (Number(i.quantity || 1) * Number(i.price || i.unit_price || 0))), 0);
  const taxAmount = invoice.tax_amount || subtotal * (Number(invoice.tax_rate || 0) / 100);
  const discount = invoice.discount || 0;
  const total = invoice.total || invoice.total_amount || subtotal + taxAmount - discount;
  const statusConf = STATUS_CONFIG[invoice.status] || STATUS_CONFIG.DRAFT;
  const hotel = invoice.hotel || {};

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/invoices"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Invoices
        </Link>
        <div className="flex items-center gap-2">
          <Link to={`/invoices/${invoice.id}/edit`} className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700 rounded-lg transition-colors">
            <Edit2 size={16} /> Edit
          </Link>
          <Button variant="ghost" size="sm" leftIcon={Download} onClick={handleDownloadPDF}>
            Download PDF
          </Button>
          {invoice.status !== 'PAID' && invoice.status !== 'VOID' && (
            <>
              <Button variant="ghost" size="sm" leftIcon={Send} onClick={handleSend}>
                Send
              </Button>
              <Button size="sm" leftIcon={CheckCircle} onClick={handleMarkPaid} variant="success">
                Mark as Paid
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        {/* Invoice Header */}
        <div className="px-6 py-6 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-800 dark:text-white">
                    {hotel.name || 'Hotel Name'}
                  </h1>
                  {hotel.address && (
                    <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <MapPin size={12} /> {hotel.address}{hotel.city ? `, ${hotel.city}` : ''}
                    </p>
                  )}
                  {hotel.email && (
                    <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Mail size={12} /> {hotel.email}
                    </p>
                  )}
                  {hotel.phone && (
                    <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Phone size={12} /> {hotel.phone}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
                  Invoice #{invoice.invoice_number || invoice.id}
                </h2>
              </div>
              <Badge variant={statusConf.variant} size="md">
                {statusConf.label}
              </Badge>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Created: {formatDate(invoice.created_at)}
              </p>
              {invoice.due_date && (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Due: {formatDate(invoice.due_date)}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Guest & Booking Info */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              Bill To
            </h3>
            <p className="text-sm font-medium text-slate-800 dark:text-white">
              {invoice.customer?.full_name || invoice.guest_name || 'Guest Name'}
            </p>
            {invoice.customer?.email && (
              <p className="text-sm text-slate-500 dark:text-slate-400">{invoice.customer.email}</p>
            )}
            {invoice.customer?.phone && (
              <p className="text-sm text-slate-500 dark:text-slate-400">{invoice.customer.phone}</p>
            )}
          </div>
          {invoice.booking && (
            <div>
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Booking Details
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Booking #: <span className="font-medium text-slate-800 dark:text-white">{invoice.booking.booking_number || invoice.booking.id}</span>
              </p>
              {invoice.booking.room && (
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Room: <span className="font-medium text-slate-800 dark:text-white">{invoice.booking.room.room_number || invoice.booking.room}</span>
                </p>
              )}
              {invoice.booking.check_in && (
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Check-in: <span className="font-medium text-slate-800 dark:text-white">{formatDate(invoice.booking.check_in)}</span>
                </p>
              )}
              {invoice.booking.check_out && (
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Check-out: <span className="font-medium text-slate-800 dark:text-white">{formatDate(invoice.booking.check_out)}</span>
                </p>
              )}
            </div>
          )}
        </div>

        {/* Line Items */}
        <div className="px-6 py-4">
          {items.length > 0 ? (
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="text-left py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Description</th>
                  <th className="text-right py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Qty</th>
                  <th className="text-right py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Unit Price</th>
                  <th className="text-right py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, i) => {
                  const qty = Number(item.quantity || 1);
                  const price = Number(item.price || item.unit_price || 0);
                  const lineTotal = Number(item.total || item.subtotal || qty * price);
                  return (
                    <tr key={i} className="border-b border-slate-100 dark:border-slate-800 last:border-0">
                      <td className="py-3 text-sm text-slate-700 dark:text-slate-300">
                        {item.description || item.name || 'Item'}
                      </td>
                      <td className="py-3 text-sm text-right text-slate-600 dark:text-slate-400">{qty}</td>
                      <td className="py-3 text-sm text-right text-slate-600 dark:text-slate-400">{formatCurrency(price)}</td>
                      <td className="py-3 text-sm text-right font-medium text-slate-800 dark:text-white">{formatCurrency(lineTotal)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <p className="text-sm text-slate-400 text-center py-8">No line items</p>
          )}
        </div>

        {/* Totals */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700">
          <div className="flex justify-end">
            <div className="w-72 space-y-2">
              <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {Number(invoice.tax_rate || 0) > 0 && (
                <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                  <span>Tax ({invoice.tax_rate}%)</span>
                  <span>{formatCurrency(taxAmount)}</span>
                </div>
              )}
              {Number(discount) > 0 && (
                <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                  <span>Discount</span>
                  <span>-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
                <span className="text-base font-bold text-slate-800 dark:text-white">Total</span>
                <span className="text-base font-bold text-slate-800 dark:text-white">{formatCurrency(total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 dark:text-slate-400">Payment Status</span>
                <Badge variant={statusConf.variant} size="sm">
                  {statusConf.label}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Notes */}
        {invoice.notes && (
          <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Notes</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">{invoice.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
}

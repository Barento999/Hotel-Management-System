import { FileText, DollarSign, List } from 'lucide-react';
import Card from '../ui/Card';
import PaymentStatusBadge from './PaymentStatusBadge';
import { formatCurrency } from '../../utils/helpers';

export default function InvoiceSummaryCard({ invoice }) {
  if (!invoice) return null;

  const itemCount = invoice.items?.length ?? invoice.item_count ?? 0;

  return (
    <Card hoverable className="flex flex-col h-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText size={16} className="text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {invoice.invoiceNumber || invoice.invoice_number || `INV-${String(invoice.id).padStart(4, '0')}`}
          </h3>
        </div>
        <PaymentStatusBadge status={invoice.status} size="sm" />
      </div>

      {invoice.customer && (
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 truncate">
          {invoice.customer.fullName || invoice.customer.full_name || invoice.customer.email}
        </p>
      )}

      <div className="mt-auto pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500 dark:text-slate-400">Total</span>
          <div className="flex items-center gap-1">
            <DollarSign size={14} className="text-emerald-600 dark:text-emerald-400" />
            <span className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {formatCurrency(invoice.totalAmount ?? invoice.total_amount)}
            </span>
          </div>
        </div>

        {itemCount > 0 && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <List size={12} />
            <span>{itemCount} line item{itemCount !== 1 ? 's' : ''}</span>
          </div>
        )}
      </div>
    </Card>
  );
}

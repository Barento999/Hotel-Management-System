import { Calendar, BedDouble, DollarSign } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import { formatDate, formatCurrency } from '../../utils/helpers';
import BookingStatusBadge from './BookingStatusBadge';

export default function BookingSummaryCard({ booking }) {
  if (!booking) return null;

  return (
    <Card hoverable className="flex flex-col h-full">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {booking.bookingNumber || `BK-${String(booking.id).padStart(4, '0')}`}
        </h3>
        <BookingStatusBadge status={booking.status} size="sm" />
      </div>

      <div className="mt-3 space-y-2">
        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <Calendar size={14} className="shrink-0" />
          <span>
            {formatDate(booking.checkInDate)} — {formatDate(booking.checkOutDate)}
          </span>
        </div>

        {booking.room && (
          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
            <BedDouble size={14} className="shrink-0" />
            <span>
              Room {booking.room.roomNumber || booking.room.room_number}
              {booking.room.roomType && ` — ${booking.room.roomType}`}
              {booking.room.room_type_name && ` — ${booking.room.room_type_name}`}
            </span>
          </div>
        )}

        {booking.customer && (
          <p className="text-sm text-slate-600 dark:text-slate-400 truncate">
            {booking.customer.fullName || booking.customer.full_name || booking.customer.email}
          </p>
        )}
      </div>

      <div className="mt-auto pt-3 border-t border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <DollarSign size={16} className="text-emerald-600 dark:text-emerald-400" />
          <span className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {formatCurrency(booking.totalAmount ?? booking.total_amount)}
          </span>
        </div>
      </div>
    </Card>
  );
}

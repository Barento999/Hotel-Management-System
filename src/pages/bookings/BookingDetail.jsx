import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, CalendarCheck, User, BedDouble, CreditCard,
  LogIn, LogOut, Ban, Printer, Clock, MapPin, FileText,
  DollarSign, Phone
} from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatDate, formatCurrency } from '../../utils/helpers.js';
import bookingService from '../../services/bookingService.js';

const STATUS_BADGE = {
  PENDING: 'warning',
  CONFIRMED: 'info',
  CHECKED_IN: 'success',
  CHECKED_OUT: 'default',
  CANCELLED: 'danger',
};

const formatStatusLabel = (status) =>
  status?.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || '';

export default function BookingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can } = useAuth();
  const toast = useToast();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBooking = async () => {
      setLoading(true);
      try {
        const res = await bookingService.getById(id);
        setBooking(res.data?.booking || res.data);
      } catch {
        setError('Failed to load booking details');
        toast.error('Failed to load booking details');
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [id]);

  const handleCheckIn = async () => {
    try {
      await bookingService.checkIn(id);
      toast.success('Guest checked in successfully');
      setBooking((prev) => ({ ...prev, status: 'CHECKED_IN' }));
    } catch (err) {
      toast.error(err.response?.data?.error || 'Check-in failed');
    }
  };

  const handleCheckOut = async () => {
    try {
      await bookingService.checkOut(id);
      toast.success('Guest checked out successfully');
      setBooking((prev) => ({ ...prev, status: 'CHECKED_OUT' }));
    } catch (err) {
      toast.error(err.response?.data?.error || 'Check-out failed');
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await bookingService.cancel(id);
      toast.success('Booking cancelled');
      setBooking((prev) => ({ ...prev, status: 'CANCELLED' }));
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to cancel booking');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="animate-pulse space-y-6">
          <div className="h-6 bg-cream-200 dark:bg-navy-700 rounded w-32" />
          <div className="h-48 bg-cream-200 dark:bg-navy-700 rounded-xl" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-48 bg-cream-200 dark:bg-navy-700 rounded-xl" />
            <div className="h-48 bg-cream-200 dark:bg-navy-700 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <button
          onClick={() => navigate('/bookings')}
          className="inline-flex items-center gap-2 text-sm text-navy-500 hover:text-navy-700 dark:text-navy-400 dark:hover:text-navy-200"
        >
          <ArrowLeft size={16} /> Back to Bookings
        </button>
        <div className="text-center py-20">
          <CalendarCheck size={48} className="mx-auto text-navy-300 dark:text-navy-600 mb-4" strokeWidth={1.5} />
          <h2 className="text-lg font-semibold text-navy-800 dark:text-cream-100 mb-2">
            {error ? 'Error Loading Booking' : 'Booking Not Found'}
          </h2>
          <p className="text-navy-500 dark:text-navy-400 text-sm">
            {error || "The booking you're looking for doesn't exist or has been removed."}
          </p>
          <Button className="mt-4" onClick={() => navigate('/bookings')}>
            Back to Bookings
          </Button>
        </div>
      </div>
    );
  }

  const nights = booking.check_in_date && booking.check_out_date
    ? Math.max(0, Math.ceil((new Date(booking.check_out_date) - new Date(booking.check_in_date)) / (1000 * 60 * 60 * 24)))
    : 0;

  const guest = booking.customer || {};
  const room = booking.room || {};

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <button
        onClick={() => navigate('/bookings')}
        className="inline-flex items-center gap-2 text-sm text-navy-500 hover:text-navy-700 dark:text-navy-400 dark:hover:text-navy-200 transition-colors"
      >
        <ArrowLeft size={16} /> Back to Bookings
      </button>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-navy-800 dark:text-cream-100">
              Booking #{booking.booking_number || `BK-${String(booking.id).padStart(4, '0')}`}
            </h1>
            <Badge variant={STATUS_BADGE[booking.status] || 'default'} dot>
              {formatStatusLabel(booking.status)}
            </Badge>
          </div>
          <p className="text-navy-500 dark:text-navy-400 text-sm mt-1">
            {booking.booking_type?.replace(/_/g, ' ') || 'Standard'} booking
            {booking.created_at && ` - Created ${formatDate(booking.created_at)}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" leftIcon={Printer} onClick={handlePrint} size="sm">
            Print
          </Button>
          {booking.status === 'CONFIRMED' && can('SUPER_ADMIN', 'RECEPTIONIST') && (
            <Button variant="success" leftIcon={LogIn} onClick={handleCheckIn}>
              Check In
            </Button>
          )}
          {booking.status === 'CHECKED_IN' && can('SUPER_ADMIN', 'RECEPTIONIST', 'CASHIER') && (
            <Button variant="warning" leftIcon={LogOut} onClick={handleCheckOut}>
              Check Out
            </Button>
          )}
          {(booking.status === 'PENDING' || booking.status === 'CONFIRMED') && can('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST') && (
            <Button variant="danger" leftIcon={Ban} onClick={handleCancel}>
              Cancel Booking
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-300 dark:border-navy-700 p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-blue-50 dark:bg-blue-900/20">
              <CalendarCheck size={20} className="text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-navy-500 dark:text-navy-400">Check-in</p>
              <p className="text-sm font-semibold text-navy-800 dark:text-cream-100">{formatDate(booking.check_in_date)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-300 dark:border-navy-700 p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-purple-50 dark:bg-purple-900/20">
              <CalendarCheck size={20} className="text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-xs text-navy-500 dark:text-navy-400">Check-out</p>
              <p className="text-sm font-semibold text-navy-800 dark:text-cream-100">{formatDate(booking.check_out_date)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-300 dark:border-navy-700 p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
              <Clock size={20} className="text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-xs text-navy-500 dark:text-navy-400">Duration</p>
              <p className="text-sm font-semibold text-navy-800 dark:text-cream-100">{nights} night{nights !== 1 ? 's' : ''}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-300 dark:border-navy-700 p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-900/20">
              <DollarSign size={20} className="text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-xs text-navy-500 dark:text-navy-400">Total Amount</p>
              <p className="text-sm font-bold text-navy-800 dark:text-cream-100">{formatCurrency(booking.total_amount)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card
          headerTitle="Guest Information"
          headerSubtitle="Details about the guest"
          headerActions={
            booking.customer_id && (
              <Link to={`/guests/${booking.customer_id}`}>
                <Button variant="ghost" size="sm">View Profile</Button>
              </Link>
            )
          }
        >
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                <User size={24} className="text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="font-semibold text-navy-800 dark:text-cream-100">
                  {booking.guest_name || guest.full_name || '-'}
                </p>
                <p className="text-sm text-navy-500 dark:text-navy-400">
                  {booking.guest_email || guest.email || 'No email'}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3">
              <div className="flex items-center gap-3 text-sm">
                <Phone size={16} className="text-navy-400 dark:text-navy-500" />
                <span className="text-navy-700 dark:text-navy-300">{booking.guest_phone || guest.phone || '-'}</span>
              </div>
              {guest.address && (
                <div className="flex items-center gap-3 text-sm">
                  <MapPin size={16} className="text-navy-400 dark:text-navy-500" />
                  <span className="text-navy-700 dark:text-navy-300">{guest.address}</span>
                </div>
              )}
              {guest.id_number && (
                <div className="flex items-center gap-3 text-sm">
                  <FileText size={16} className="text-navy-400 dark:text-navy-500" />
                  <span className="text-navy-700 dark:text-navy-300">
                    {guest.id_type?.replace(/_/g, ' ') || 'ID'}: {guest.id_number}
                  </span>
                </div>
              )}
            </div>
          </div>
        </Card>

        <Card
          headerTitle="Room Information"
          headerSubtitle="Assigned room details"
          headerActions={
            booking.room_id && (
              <Link to={`/rooms/${booking.room_id}`}>
                <Button variant="ghost" size="sm">View Room</Button>
              </Link>
            )
          }
        >
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center">
                <BedDouble size={24} className="text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="font-semibold text-navy-800 dark:text-cream-100">
                  Room {booking.room_number || room.room_number || '-'}
                </p>
                <p className="text-sm text-navy-500 dark:text-navy-400">
                  {booking.room_type || room.room_type || '-'}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-cream-50 dark:bg-navy-800/50">
                <p className="text-xs text-navy-500 dark:text-navy-400">Floor</p>
                <p className="text-sm font-medium text-navy-800 dark:text-cream-100">{booking.floor || room.floor || '-'}</p>
              </div>
              <div className="p-3 rounded-lg bg-cream-50 dark:bg-navy-800/50">
                <p className="text-xs text-navy-500 dark:text-navy-400">Price/Night</p>
                <p className="text-sm font-medium text-navy-800 dark:text-cream-100">
                  {formatCurrency(booking.price_per_night || room.price_per_night)}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-cream-50 dark:bg-navy-800/50">
                <p className="text-xs text-navy-500 dark:text-navy-400">Capacity</p>
                <p className="text-sm font-medium text-navy-800 dark:text-cream-100">
                  {room.capacity ? `${room.capacity} guests` : '-'}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-cream-50 dark:bg-navy-800/50">
                <p className="text-xs text-navy-500 dark:text-navy-400">Room Status</p>
                <Badge variant={room.status === 'OCCUPIED' ? 'danger' : room.status === 'AVAILABLE' ? 'success' : 'default'} size="sm">
                  {room.status?.replace(/_/g, ' ') || '-'}
                </Badge>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card headerTitle="Payment History">
        {booking.payments && booking.payments.length > 0 ? (
          <div className="space-y-3">
            {booking.payments.map((payment, idx) => (
              <div
                key={payment.id || idx}
                className="flex items-center justify-between p-4 rounded-lg border border-cream-300 dark:border-navy-700 hover:bg-cream-50 dark:hover:bg-navy-800/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    payment.status === 'COMPLETED'
                      ? 'bg-emerald-100 dark:bg-emerald-900/30'
                      : payment.status === 'PENDING'
                      ? 'bg-amber-100 dark:bg-amber-900/30'
                      : 'bg-red-100 dark:bg-red-900/30'
                  }`}>
                    <CreditCard size={18} className={
                      payment.status === 'COMPLETED'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : payment.status === 'PENDING'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-red-600 dark:text-red-400'
                    } />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-navy-800 dark:text-cream-100">
                      {formatCurrency(payment.amount)}
                    </p>
                    <p className="text-xs text-navy-500 dark:text-navy-400">
                      {payment.payment_method?.replace(/_/g, ' ') || '-'} {payment.reference_number ? `• ${payment.reference_number}` : ''}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge
                    variant={payment.status === 'COMPLETED' ? 'success' : payment.status === 'PENDING' ? 'warning' : payment.status === 'REFUNDED' ? 'purple' : 'danger'}
                    size="sm"
                  >
                    {payment.status}
                  </Badge>
                  <p className="text-xs text-navy-400 dark:text-navy-500 mt-1">
                    {formatDate(payment.created_at || payment.payment_date)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <CreditCard size={32} className="mx-auto text-navy-300 dark:text-navy-600 mb-2" />
            <p className="text-sm text-navy-500 dark:text-navy-400">No payments recorded for this booking</p>
          </div>
        )}
      </Card>

      {booking.notes && (
        <Card headerTitle="Notes">
          <p className="text-sm text-navy-700 dark:text-navy-300 whitespace-pre-wrap">{booking.notes}</p>
        </Card>
      )}
    </div>
  );
}

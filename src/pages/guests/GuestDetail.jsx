import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, User, Mail, Phone, MapPin, FileText, Star,
  ShieldAlert, Edit2, CalendarCheck, CreditCard, Award,
  Globe, Clock, DollarSign, Plus
} from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Avatar from '../../components/ui/Avatar.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Tabs from '../../components/ui/Tabs.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatDate, formatCurrency } from '../../utils/helpers.js';
import customerService from '../../services/customerService.js';

const ID_TYPE_OPTIONS = [
  { value: 'PASSPORT', label: 'Passport' },
  { value: 'NATIONAL_ID', label: 'National ID' },
  { value: 'DRIVERS_LICENSE', label: "Driver's License" },
];

const COUNTRY_OPTIONS = [
  { value: 'US', label: 'United States' },
  { value: 'UK', label: 'United Kingdom' },
  { value: 'CA', label: 'Canada' },
  { value: 'AU', label: 'Australia' },
  { value: 'DE', label: 'Germany' },
  { value: 'FR', label: 'France' },
  { value: 'JP', label: 'Japan' },
  { value: 'CN', label: 'China' },
  { value: 'IN', label: 'India' },
  { value: 'BR', label: 'Brazil' },
  { value: 'NG', label: 'Nigeria' },
  { value: 'KE', label: 'Kenya' },
  { value: 'ZA', label: 'South Africa' },
  { value: 'AE', label: 'United Arab Emirates' },
  { value: 'SA', label: 'Saudi Arabia' },
  { value: 'OTHER', label: 'Other' },
];

const BOOKING_STATUS_BADGE = {
  PENDING: 'warning',
  CONFIRMED: 'info',
  CHECKED_IN: 'success',
  CHECKED_OUT: 'default',
  CANCELLED: 'danger',
};

const PAYMENT_STATUS_BADGE = {
  COMPLETED: 'success',
  PENDING: 'warning',
  FAILED: 'danger',
  REFUNDED: 'purple',
};

export default function GuestDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can } = useAuth();
  const toast = useToast();

  const [guest, setGuest] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('bookings');

  const [showEditModal, setShowEditModal] = useState(false);
  const [form, setForm] = useState({});
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const fetchGuest = useCallback(async () => {
    setLoading(true);
    try {
      const res = await customerService.getById(id);
      setGuest(res.data?.guest || res.data);
    } catch {
      toast.error('Failed to load guest details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchBookings = useCallback(async () => {
    try {
      const res = await customerService.getBookings(id);
      setBookings(Array.isArray(res.data) ? res.data : res.data?.bookings || []);
    } catch {
      toast.error('Failed to load bookings');
    }
  }, [id]);

  useEffect(() => {
    fetchGuest();
    fetchBookings();
  }, [fetchGuest, fetchBookings]);

  useEffect(() => {
    if (guest) {
      setForm({
        full_name: guest.full_name || '',
        email: guest.email || '',
        phone: guest.phone || '',
        id_type: guest.id_type || 'PASSPORT',
        id_number: guest.id_number || '',
        address: guest.address || '',
        city: guest.city || '',
        country: guest.country || '',
        emergency_contact_name: guest.emergency_contact_name || '',
        emergency_contact_phone: guest.emergency_contact_phone || '',
        is_vip: guest.is_vip || false,
        is_blacklisted: guest.is_blacklisted || false,
      });
    }
  }, [guest]);

  useEffect(() => {
    if (activeTab === 'payments' && bookings.length > 0) {
      const allPayments = bookings.flatMap((b) =>
        (b.payments || []).map((p) => ({
          ...p,
          booking_number: b.booking_number || `BK-${String(b.id).padStart(4, '0')}`,
          guest_name: guest?.full_name || '',
          room_number: b.room_number || b.room?.room_number || '',
        }))
      );
      setPayments(allPayments.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
    }
  }, [activeTab, bookings, guest]);

  const openEdit = () => {
    setFormErrors({});
    setShowEditModal(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!form.full_name.trim()) errors.full_name = 'Full name is required';
    if (!form.phone.trim()) errors.phone = 'Phone number is required';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.email = 'Invalid email address';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      await customerService.update(id, {
        full_name: form.full_name.trim(),
        email: form.email.trim() || null,
        phone: form.phone.trim(),
        id_type: form.id_type,
        id_number: form.id_number.trim() || null,
        address: form.address.trim() || null,
        city: form.city.trim() || null,
        country: form.country || null,
        emergency_contact_name: form.emergency_contact_name.trim() || null,
        emergency_contact_phone: form.emergency_contact_phone.trim() || null,
        is_vip: form.is_vip,
        is_blacklisted: form.is_blacklisted,
      });
      toast.success('Guest profile updated');
      setShowEditModal(false);
      fetchGuest();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update guest');
    } finally {
      setSubmitting(false);
    }
  };

  const totalSpent = bookings.reduce((sum, b) => sum + parseFloat(b.total_amount || 0), 0);
  const totalBookings = bookings.length;
  const loyaltyPoints = guest?.loyalty_points || 0;

  const bookingColumns = [
    {
      key: 'booking_number',
      label: 'Booking #',
      sortable: true,
      render: (val, row) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/bookings/${row.id}`);
          }}
          className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
        >
          {val || `BK-${String(row.id).padStart(4, '0')}`}
        </button>
      ),
    },
    {
      key: 'room_number',
      label: 'Room',
      sortable: true,
      render: (val, row) => `${val || row.room?.room_number || '-'}`,
    },
    {
      key: 'check_in_date',
      label: 'Check-in',
      sortable: true,
      render: (val) => formatDate(val),
    },
    {
      key: 'check_out_date',
      label: 'Check-out',
      sortable: true,
      render: (val) => formatDate(val),
    },
    {
      key: 'total_amount',
      label: 'Amount',
      sortable: true,
      render: (val) => <span className="font-medium">{formatCurrency(val)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (val) => (
        <Badge variant={BOOKING_STATUS_BADGE[val] || 'default'} dot>
          {val?.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
        </Badge>
      ),
    },
  ];

  const paymentColumns = [
    {
      key: 'booking_number',
      label: 'Booking',
      sortable: true,
    },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      render: (val) => <span className="font-medium">{formatCurrency(val)}</span>,
    },
    {
      key: 'payment_method',
      label: 'Method',
      sortable: true,
      render: (val) => <span className="capitalize">{val?.replace(/_/g, ' ') || '-'}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (val) => (
        <Badge variant={PAYMENT_STATUS_BADGE[val] || 'default'} size="sm">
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
  ];

  const tabs = [
    { key: 'bookings', label: 'Bookings', icon: CalendarCheck, count: totalBookings },
    { key: 'payments', label: 'Payments', icon: CreditCard, count: payments.length },
    { key: 'loyalty', label: 'Loyalty', icon: Award },
  ];

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="animate-pulse space-y-6">
          <div className="h-6 bg-cream-200 dark:bg-navy-700 rounded w-32" />
          <div className="h-48 bg-cream-200 dark:bg-navy-700 rounded-xl" />
          <div className="h-96 bg-cream-200 dark:bg-navy-700 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!guest) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <button
          onClick={() => navigate('/guests')}
          className="inline-flex items-center gap-2 text-sm text-navy-500 hover:text-navy-700 dark:text-navy-400 dark:hover:text-cream-200"
        >
          <ArrowLeft size={16} /> Back to Guests
        </button>
        <div className="text-center py-20">
          <User size={48} className="mx-auto text-cream-300 dark:text-navy-600 mb-4" strokeWidth={1.5} />
          <h2 className="text-lg font-semibold text-navy-900 dark:text-cream-100 mb-2">Guest Not Found</h2>
          <p className="text-navy-500 dark:text-navy-400 text-sm">
            The guest profile you're looking for doesn't exist.
          </p>
          <Button className="mt-4" onClick={() => navigate('/guests')}>
            Back to Guests
          </Button>
        </div>
      </div>
    );
  }

  const countryName = COUNTRY_OPTIONS.find((c) => c.value === guest.country)?.label || guest.country;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <button
        onClick={() => navigate('/guests')}
        className="inline-flex items-center gap-2 text-sm text-navy-500 hover:text-navy-700 dark:text-navy-400 dark:hover:text-cream-200 transition-colors"
      >
        <ArrowLeft size={16} /> Back to Guests
      </button>

      <Card className="overflow-hidden">
        <div className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <Avatar name={guest.full_name} size="xl" />
            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-navy-900 dark:text-cream-100">
                  {guest.full_name}
                </h1>
                {guest.is_vip && (
                  <Badge variant="warning" size="md">
                    <Star size={12} /> VIP
                  </Badge>
                )}
                {guest.is_blacklisted && (
                  <Badge variant="danger" size="md">
                    <ShieldAlert size={12} /> Blacklisted
                  </Badge>
                )}
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-2 text-sm text-navy-500 dark:text-navy-400">
                {guest.email && (
                  <span className="flex items-center gap-1.5">
                    <Mail size={14} /> {guest.email}
                  </span>
                )}
                {guest.phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone size={14} /> {guest.phone}
                  </span>
                )}
                {countryName && (
                  <span className="flex items-center gap-1.5">
                    <Globe size={14} /> {countryName}
                  </span>
                )}
              </div>
            </div>
            {can('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST') && (
              <Button leftIcon={Edit2} onClick={openEdit}>
                Edit Profile
              </Button>
            )}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-blue-50 dark:bg-blue-900/20">
              <CalendarCheck size={20} className="text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-navy-500 dark:text-navy-400">Total Bookings</p>
              <p className="text-lg font-bold text-navy-900 dark:text-cream-100">{totalBookings}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
              <DollarSign size={20} className="text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-xs text-navy-500 dark:text-navy-400">Total Spent</p>
              <p className="text-lg font-bold text-navy-900 dark:text-cream-100">{formatCurrency(totalSpent)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-900/20">
              <Award size={20} className="text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-xs text-navy-500 dark:text-navy-400">Loyalty Points</p>
              <p className="text-lg font-bold text-navy-900 dark:text-cream-100">{loyaltyPoints}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-purple-50 dark:bg-purple-900/20">
              <CreditCard size={20} className="text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-xs text-navy-500 dark:text-navy-400">Payments</p>
              <p className="text-lg font-bold text-navy-900 dark:text-cream-100">{payments.length}</p>
            </div>
          </div>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="px-6 py-3 bg-cream-50 dark:bg-navy-800/50 border-b border-cream-200 dark:border-navy-700">
          <h3 className="text-sm font-semibold text-navy-700 dark:text-cream-300">Personal Details</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="flex items-start gap-3">
              <FileText size={16} className="text-navy-400 dark:text-navy-500 mt-0.5" />
              <div>
                <p className="text-xs text-navy-500 dark:text-navy-400">ID Type & Number</p>
                <p className="text-sm font-medium text-navy-900 dark:text-cream-100">
                  {guest.id_type?.replace(/_/g, ' ') || '-'} {guest.id_number ? `- ${guest.id_number}` : ''}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin size={16} className="text-navy-400 dark:text-navy-500 mt-0.5" />
              <div>
                <p className="text-xs text-navy-500 dark:text-navy-400">Address</p>
                <p className="text-sm font-medium text-navy-900 dark:text-cream-100">
                  {guest.address || '-'}{guest.city ? `, ${guest.city}` : ''}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Globe size={16} className="text-navy-400 dark:text-navy-500 mt-0.5" />
              <div>
                <p className="text-xs text-navy-500 dark:text-navy-400">Country</p>
                <p className="text-sm font-medium text-navy-900 dark:text-cream-100">{countryName || '-'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <User size={16} className="text-navy-400 dark:text-navy-500 mt-0.5" />
              <div>
                <p className="text-xs text-navy-500 dark:text-navy-400">Emergency Contact</p>
                <p className="text-sm font-medium text-navy-900 dark:text-cream-100">
                  {guest.emergency_contact_name || '-'}
                  {guest.emergency_contact_phone && (
                    <span className="text-navy-500 dark:text-navy-400 font-normal ml-1">
                      ({guest.emergency_contact_phone})
                    </span>
                  )}
                </p>
              </div>
            </div>
            {guest.created_at && (
              <div className="flex items-start gap-3">
                <Clock size={16} className="text-navy-400 dark:text-navy-500 mt-0.5" />
                <div>
                  <p className="text-xs text-navy-500 dark:text-navy-400">Registered</p>
                  <p className="text-sm font-medium text-navy-900 dark:text-cream-100">
                    {formatDate(guest.created_at)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 shadow-sm">
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        <div className="p-6">
          {activeTab === 'bookings' && (
            <DataTable
              columns={bookingColumns}
              data={bookings}
              emptyIcon={CalendarCheck}
              emptyTitle="No bookings yet"
              emptyDescription="This guest hasn't made any bookings"
              onRowClick={(row) => navigate(`/bookings/${row.id}`)}
            />
          )}

          {activeTab === 'payments' && (
            <DataTable
              columns={paymentColumns}
              data={payments}
              emptyIcon={CreditCard}
              emptyTitle="No payments yet"
              emptyDescription="No payment records found for this guest"
            />
          )}

          {activeTab === 'loyalty' && (
            <div className="space-y-6">
              <div className="text-center py-8">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-amber-100 dark:bg-amber-900/30 mb-4">
                  <Award size={40} className="text-amber-600 dark:text-amber-400" />
                </div>
                <p className="text-3xl font-bold text-navy-900 dark:text-cream-100">{loyaltyPoints}</p>
                <p className="text-sm text-navy-500 dark:text-navy-400 mt-1">Loyalty Points</p>
              </div>

              {loyaltyPoints > 0 && (
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 rounded-lg bg-cream-50 dark:bg-navy-800/50">
                    <p className="text-sm text-navy-500 dark:text-navy-400">Tier</p>
                    <p className="font-bold text-navy-900 dark:text-cream-100">
                      {loyaltyPoints >= 1000 ? 'Gold' : loyaltyPoints >= 500 ? 'Silver' : 'Bronze'}
                    </p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-cream-50 dark:bg-navy-800/50">
                    <p className="text-sm text-navy-500 dark:text-navy-400">Points Earned</p>
                    <p className="font-bold text-navy-900 dark:text-cream-100">{loyaltyPoints}</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-cream-50 dark:bg-navy-800/50">
                    <p className="text-sm text-navy-500 dark:text-navy-400">Points Redeemed</p>
                    <p className="font-bold text-navy-900 dark:text-cream-100">0</p>
                  </div>
                </div>
              )}

              <div>
                <h4 className="text-sm font-semibold text-navy-700 dark:text-cream-300 mb-3">Points History</h4>
                {bookings.filter((b) => b.status === 'CHECKED_OUT').length > 0 ? (
                  <div className="space-y-2">
                    {bookings
                      .filter((b) => b.status === 'CHECKED_OUT')
                      .map((b) => (
                        <div
                          key={b.id}
                          className="flex items-center justify-between p-3 rounded-lg border border-cream-200 dark:border-navy-700 hover:bg-cream-50 dark:hover:bg-navy-800/50 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                              <Plus size={14} className="text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-navy-900 dark:text-cream-100">
                                Booking #{b.booking_number || b.id}
                              </p>
                              <p className="text-xs text-navy-500 dark:text-navy-400">
                                {formatDate(b.check_out_date)}
                              </p>
                            </div>
                          </div>
                          <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                            +{Math.floor(parseFloat(b.total_amount || 0) / 10)} pts
                          </span>
                        </div>
                      ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={Award}
                    title="No loyalty history"
                    description="Points are earned when bookings are completed"
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Guest Profile"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowEditModal(false)}>Cancel</Button>
            <Button onClick={handleSubmit} loading={submitting}>
              Update Profile
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
              error={formErrors.full_name}
              className="sm:col-span-2"
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              error={formErrors.email}
            />
            <Input
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
              error={formErrors.phone}
            />
            <Select
              label="ID Type"
              options={ID_TYPE_OPTIONS}
              value={form.id_type}
              onChange={(e) => setForm({ ...form, id_type: e.target.value })}
            />
            <Input
              label="ID Number"
              value={form.id_number}
              onChange={(e) => setForm({ ...form, id_number: e.target.value })}
            />
            <Input
              label="Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="sm:col-span-2"
            />
            <Input
              label="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
            <Select
              label="Country"
              options={COUNTRY_OPTIONS}
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              placeholder="Select country"
            />
          </div>

          <div className="border-t border-cream-200 dark:border-navy-700 pt-4">
            <h4 className="text-sm font-semibold text-navy-700 dark:text-cream-300 mb-3">Emergency Contact</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Contact Name"
                value={form.emergency_contact_name}
                onChange={(e) => setForm({ ...form, emergency_contact_name: e.target.value })}
              />
              <Input
                label="Contact Phone"
                value={form.emergency_contact_phone}
                onChange={(e) => setForm({ ...form, emergency_contact_phone: e.target.value })}
              />
            </div>
          </div>

          <div className="border-t border-cream-200 dark:border-navy-700 pt-4 space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg border border-cream-200 dark:border-navy-700 bg-cream-50 dark:bg-navy-800/50">
              <div>
                <p className="text-sm font-medium text-navy-700 dark:text-cream-300">VIP Status</p>
                <p className="text-xs text-navy-500 dark:text-navy-400">Mark this guest as a VIP</p>
              </div>
              <button
                type="button"
                onClick={() => setForm({ ...form, is_vip: !form.is_vip })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.is_vip ? 'bg-amber-500' : 'bg-cream-300 dark:bg-navy-600'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${form.is_vip ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-cream-200 dark:border-navy-700 bg-cream-50 dark:bg-navy-800/50">
              <div>
                <p className="text-sm font-medium text-navy-700 dark:text-cream-300">Blacklist</p>
                <p className="text-xs text-navy-500 dark:text-navy-400">Block this guest from future bookings</p>
              </div>
              <button
                type="button"
                onClick={() => setForm({ ...form, is_blacklisted: !form.is_blacklisted })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.is_blacklisted ? 'bg-red-500' : 'bg-cream-300 dark:bg-navy-600'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${form.is_blacklisted ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus, CalendarCheck, LogIn, LogOut, Ban, Eye,
  X, DollarSign, BedDouble, User, Clock
} from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import Modal from '../../components/ui/Modal.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import SearchInput from '../../components/ui/SearchInput.jsx';
import FilterDropdown from '../../components/ui/FilterDropdown.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import Tabs from '../../components/ui/Tabs.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatDate, formatCurrency } from '../../utils/helpers.js';
import bookingService from '../../services/bookingService.js';
import customerService from '../../services/customerService.js';
import roomService from '../../services/roomService.js';

const STATUS_TABS = [
  { key: '', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'CHECKED_IN', label: 'Checked In' },
  { key: 'CHECKED_OUT', label: 'Checked Out' },
  { key: 'CANCELLED', label: 'Cancelled' },
];

const STATUS_BADGE = {
  PENDING: 'warning',
  CONFIRMED: 'info',
  CHECKED_IN: 'success',
  CHECKED_OUT: 'default',
  CANCELLED: 'danger',
};

const BOOKING_TYPE_OPTIONS = [
  { value: 'ONLINE', label: 'Online' },
  { value: 'WALK_IN', label: 'Walk-in' },
  { value: 'ADVANCE', label: 'Advance' },
];

const ROOM_TYPE_FILTER_OPTIONS = [
  { value: 'standard', label: 'Standard' },
  { value: 'deluxe', label: 'Deluxe' },
  { value: 'suite', label: 'Suite' },
  { value: 'presidential', label: 'Presidential' },
];

const emptyBookingForm = {
  guest_id: '',
  room_id: '',
  check_in_date: '',
  check_out_date: '',
  notes: '',
  booking_type: 'ONLINE',
};

const emptyGuestForm = {
  full_name: '',
  email: '',
  phone: '',
  id_type: 'PASSPORT',
  id_number: '',
  address: '',
  city: '',
  country: '',
  emergency_contact_name: '',
  emergency_contact_phone: '',
};

export default function Bookings() {
  const { can } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [guests, setGuests] = useState([]);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('');
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [filterRoomType, setFilterRoomType] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const [showNewBookingModal, setShowNewBookingModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showGuestInline, setShowGuestInline] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [bookingForm, setBookingForm] = useState(emptyBookingForm);
  const [guestForm, setGuestForm] = useState(emptyGuestForm);
  const [submitting, setSubmitting] = useState(false);
  const [guestSearch, setGuestSearch] = useState('');

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (activeTab) params.status = activeTab;
      if (search) params.search = search;
      const res = await bookingService.getAll(params);
      setBookings(Array.isArray(res.data) ? res.data : res.data?.bookings || []);
    } catch {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, [activeTab, search]);

  const fetchGuests = useCallback(async () => {
    try {
      const res = await customerService.getAll({ search: guestSearch || undefined });
      setGuests(Array.isArray(res.data) ? res.data : res.data?.guests || []);
    } catch {
      /* silent */
    }
  }, [guestSearch]);

  const fetchAvailableRooms = useCallback(async () => {
    try {
      const res = await roomService.getAll({ status: 'AVAILABLE' });
      setAvailableRooms(Array.isArray(res.data) ? res.data : res.data?.rooms || []);
    } catch {
      /* silent */
    }
  }, []);
  useEffect(() => { fetchBookings(); }, [fetchBookings]);
  useEffect(() => { fetchGuests(); }, [fetchGuests]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, search, dateFrom, dateTo, filterRoomType, perPage]);

  const statusCounts = useMemo(() => {
    const counts = { '': 0, PENDING: 0, CONFIRMED: 0, CHECKED_IN: 0, CHECKED_OUT: 0, CANCELLED: 0 };
    bookings.forEach((b) => {
      if (counts[b.status] !== undefined) counts[b.status]++;
      counts['']++;
    });
    return counts;
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    let result = [...bookings];
    if (dateFrom) {
      result = result.filter((b) => b.check_in_date >= dateFrom);
    }
    if (dateTo) {
      result = result.filter((b) => b.check_out_date <= dateTo);
    }
    if (filterRoomType) {
      result = result.filter((b) => {
        const rt = (b.room_type || b.room?.room_type || '').toLowerCase();
        return rt === filterRoomType.toLowerCase();
      });
    }
    return result;
  }, [bookings, dateFrom, dateTo, filterRoomType]);

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / perPage));
  const paginatedBookings = filteredBookings.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const openNewBooking = () => {
    setBookingForm(emptyBookingForm);
    setGuestForm(emptyGuestForm);
    setShowGuestInline(false);
    setGuestSearch('');
    setShowNewBookingModal(true);
    fetchAvailableRooms();
    fetchGuests();
  };

  const openDetail = (booking) => {
    setSelectedBooking(booking);
    setShowDetailModal(true);
  };

  const calculateNights = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    return Math.max(0, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
  };

  const estimatedTotal = useMemo(() => {
    const nights = calculateNights(bookingForm.check_in_date, bookingForm.check_out_date);
    const room = availableRooms.find((r) => r.id === bookingForm.room_id);
    if (!room || !nights) return 0;
    return nights * parseFloat(room.price_per_night || 0);
  }, [bookingForm.check_in_date, bookingForm.check_out_date, bookingForm.room_id, availableRooms]);

  const handleCreateGuest = async (e) => {
    e.preventDefault();
    try {
      const res = await customerService.create(guestForm);
      const newGuest = res.data?.guest || res.data;
      setGuests((prev) => [newGuest, ...prev]);
      setBookingForm((prev) => ({ ...prev, guest_id: newGuest.id }));
      setShowGuestInline(false);
      toast.success('Guest created successfully');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create guest');
    }
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    if (!bookingForm.guest_id) {
      toast.error('Please select a guest');
      return;
    }
    if (!bookingForm.room_id) {
      toast.error('Please select a room');
      return;
    }
    if (!bookingForm.check_in_date || !bookingForm.check_out_date) {
      toast.error('Please select check-in and check-out dates');
      return;
    }
    if (new Date(bookingForm.check_out_date) <= new Date(bookingForm.check_in_date)) {
      toast.error('Check-out date must be after check-in date');
      return;
    }

    setSubmitting(true);
    try {
      await bookingService.create(bookingForm);
      toast.success('Booking created successfully');
      setShowNewBookingModal(false);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create booking');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckIn = async (id) => {
    try {
      await bookingService.checkIn(id);
      toast.success('Guest checked in successfully');
      setShowDetailModal(false);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Check-in failed');
    }
  };

  const handleCheckOut = async (id) => {
    try {
      await bookingService.checkOut(id);
      toast.success('Guest checked out successfully');
      setShowDetailModal(false);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Check-out failed');
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await bookingService.cancel(id);
      toast.success('Booking cancelled');
      setShowDetailModal(false);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to cancel booking');
    }
  };

  const tabsWithCounts = STATUS_TABS.map((tab) => ({
    ...tab,
    count: statusCounts[tab.key] || 0,
  }));

  const formatStatusLabel = (status) => {
    return status?.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || '';
  };

  const filteredGuests = useMemo(() => {
    if (!guestSearch) return guests;
    const q = guestSearch.toLowerCase();
    return guests.filter(
      (g) =>
        g.full_name?.toLowerCase().includes(q) ||
        g.email?.toLowerCase().includes(q) ||
        g.phone?.includes(q)
    );
  }, [guests, guestSearch]);

  const tableColumns = [
    {
      key: 'booking_number',
      label: 'Booking #',
      sortable: true,
      render: (val, row) => {
        const num = typeof val === 'object' ? '' : (val || `BK-${String(row.id).padStart(4, '0')}`);
        return <span className="font-semibold text-blue-600 dark:text-blue-400">{num}</span>;
      },
    },
    {
      key: 'guest_name',
      label: 'Guest',
      sortable: true,
      render: (val, row) => {
        const name = typeof val === 'object' ? (val?.name || val?.full_name || '') : (val || row.customer?.full_name || '');
        return (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
              <User size={14} className="text-blue-600 dark:text-blue-400" />
            </div>
            <span className="font-medium">{name || '-'}</span>
          </div>
        );
      },
    },
    {
      key: 'room_number',
      label: 'Room',
      sortable: true,
      render: (val, row) => {
        const roomNum = typeof val === 'object' ? (val?.room_number || '') : (val || row.room?.room_number || '');
        return (
          <div>
            <span className="font-medium">{roomNum || '-'}</span>
            <span className="text-navy-400 dark:text-navy-500 ml-1 text-xs">
              ({row.room_type || row.room?.room_type || ''})
            </span>
          </div>
        );
      },
    },
    {
      key: 'check_in_date',
      label: 'Check-in',
      sortable: true,
      render: (val) => (typeof val === 'object' ? '-' : formatDate(val)),
    },
    {
      key: 'check_out_date',
      label: 'Check-out',
      sortable: true,
      render: (val) => (typeof val === 'object' ? '-' : formatDate(val)),
    },
    {
      key: 'total_amount',
      label: 'Amount',
      sortable: true,
      render: (val) => (
        <span className="font-semibold">{typeof val === 'object' ? '-' : formatCurrency(val)}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (val) => {
        const status = typeof val === 'object' ? '' : val;
        return (
          <Badge variant={STATUS_BADGE[status] || 'default'} dot>
            {formatStatusLabel(status)}
          </Badge>
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      width: 'w-32',
      render: (_, row) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => openDetail(row)} title="View Details">
            <Eye size={14} />
          </Button>
          {row.status === 'CONFIRMED' && can('SUPER_ADMIN', 'RECEPTIONIST') && (
            <Button variant="ghost" size="sm" onClick={() => handleCheckIn(row.id)} title="Check In" className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-900/20">
              <LogIn size={14} />
            </Button>
          )}
          {row.status === 'CHECKED_IN' && can('SUPER_ADMIN', 'RECEPTIONIST', 'CASHIER') && (
            <Button variant="ghost" size="sm" onClick={() => handleCheckOut(row.id)} title="Check Out" className="text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-900/20">
              <LogOut size={14} />
            </Button>
          )}
          {(row.status === 'PENDING' || row.status === 'CONFIRMED') && can('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST') && (
            <Button variant="ghost" size="sm" onClick={() => handleCancel(row.id)} title="Cancel" className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
              <Ban size={14} />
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
          <h1 className="text-2xl font-bold text-navy-800 dark:text-cream-100">Bookings</h1>
          <p className="text-sm text-cream-600 dark:text-navy-400 mt-1">Manage reservations and check-ins</p>
        </div>
        {can('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST') && (
          <Button leftIcon={Plus} onClick={openNewBooking}>
            New Booking
          </Button>
        )}
      </div>

      <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-300 dark:border-navy-700 shadow-sm">
        <Tabs
          tabs={tabsWithCounts}
          activeTab={activeTab}
          onChange={setActiveTab}
        />
      </div>

      <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-300 dark:border-navy-700 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by booking # or guest name..."
            className="flex-1 min-w-0"
          />
          <div className="flex items-center gap-2">
            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-40"
            />
            <span className="text-navy-400 dark:text-navy-500 text-sm">to</span>
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-40"
            />
          </div>
          <FilterDropdown
            label="Room Type"
            options={ROOM_TYPE_FILTER_OPTIONS}
            value={filterRoomType}
            onChange={setFilterRoomType}
            placeholder="All Types"
          />
        </div>
      </div>

      <DataTable
        columns={tableColumns}
        data={paginatedBookings}
        loading={loading}
        emptyIcon={CalendarCheck}
        emptyTitle="No bookings found"
        emptyDescription={
          activeTab || search || dateFrom || dateTo || filterRoomType
            ? 'Try adjusting your search or filters'
            : 'Create your first booking to get started'
        }
        onRowClick={openDetail}
      />

      {filteredBookings.length > 0 && (
        <div className="flex items-center justify-between pt-2">
          <span className="text-sm text-navy-500 dark:text-navy-400">
            {filteredBookings.length} booking{filteredBookings.length !== 1 ? 's' : ''} found
          </span>
          <div className="flex items-center gap-3">
            <select
              value={perPage}
              onChange={(e) => setPerPage(Number(e.target.value))}
              className="text-sm border border-cream-400 dark:border-navy-600 rounded-lg px-2 py-1 bg-white dark:bg-navy-800 text-navy-700 dark:text-navy-300"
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
        isOpen={showNewBookingModal}
        onClose={() => setShowNewBookingModal(false)}
        title="New Booking"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowNewBookingModal(false)}>Cancel</Button>
            <Button onClick={handleCreateBooking} loading={submitting}>
              Create Booking
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateBooking} className="space-y-5">
          <div className="flex items-center justify-between">
            <Select
              label="Guest"
              options={filteredGuests.map((g) => ({
                value: g.id,
                label: `${g.full_name} - ${g.phone || g.email || ''}`,
              }))}
              value={bookingForm.guest_id}
              onChange={(e) => setBookingForm({ ...bookingForm, guest_id: e.target.value })}
              placeholder="Select a guest"
              required
              className="flex-1"
            />
            <div className="ml-3 mt-5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon={Plus}
                onClick={() => setShowGuestInline(!showGuestInline)}
              >
                New Guest
              </Button>
            </div>
          </div>

          {showGuestInline && (
            <div className="p-4 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-900/10 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-navy-700 dark:text-navy-300">Add New Guest</h4>
                <button type="button" onClick={() => setShowGuestInline(false)} className="text-navy-400 hover:text-navy-600">
                  <X size={16} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Full Name"
                  value={guestForm.full_name}
                  onChange={(e) => setGuestForm({ ...guestForm, full_name: e.target.value })}
                  required
                  className="col-span-2"
                />
                <Input
                  label="Email"
                  type="email"
                  value={guestForm.email}
                  onChange={(e) => setGuestForm({ ...guestForm, email: e.target.value })}
                />
                <Input
                  label="Phone"
                  value={guestForm.phone}
                  onChange={(e) => setGuestForm({ ...guestForm, phone: e.target.value })}
                  required
                />
                <Select
                  label="ID Type"
                  options={[
                    { value: 'PASSPORT', label: 'Passport' },
                    { value: 'NATIONAL_ID', label: 'National ID' },
                    { value: 'DRIVERS_LICENSE', label: "Driver's License" },
                  ]}
                  value={guestForm.id_type}
                  onChange={(e) => setGuestForm({ ...guestForm, id_type: e.target.value })}
                />
                <Input
                  label="ID Number"
                  value={guestForm.id_number}
                  onChange={(e) => setGuestForm({ ...guestForm, id_number: e.target.value })}
                />
                <Input
                  label="City"
                  value={guestForm.city}
                  onChange={(e) => setGuestForm({ ...guestForm, city: e.target.value })}
                />
                <Input
                  label="Country"
                  value={guestForm.country}
                  onChange={(e) => setGuestForm({ ...guestForm, country: e.target.value })}
                />
              </div>
              <Button type="button" size="sm" onClick={handleCreateGuest}>
                Create Guest
              </Button>
            </div>
          )}

          <Select
            label="Room"
            options={availableRooms.map((r) => ({
              value: r.id,
              label: `${r.room_number} - ${r.room_type || r.room_type_name || ''} (${formatCurrency(r.price_per_night)}/night)`,
            }))}
            value={bookingForm.room_id}
            onChange={(e) => setBookingForm({ ...bookingForm, room_id: e.target.value })}
            placeholder="Select an available room"
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Check-in Date"
              type="date"
              value={bookingForm.check_in_date}
              onChange={(e) => setBookingForm({ ...bookingForm, check_in_date: e.target.value })}
              required
            />
            <Input
              label="Check-out Date"
              type="date"
              value={bookingForm.check_out_date}
              onChange={(e) => setBookingForm({ ...bookingForm, check_out_date: e.target.value })}
              required
            />
          </div>

          <Select
            label="Booking Type"
            options={BOOKING_TYPE_OPTIONS}
            value={bookingForm.booking_type}
            onChange={(e) => setBookingForm({ ...bookingForm, booking_type: e.target.value })}
          />

          {bookingForm.check_in_date && bookingForm.check_out_date && bookingForm.room_id && (
            <div className="p-4 rounded-lg bg-cream-50 dark:bg-navy-800/50 border border-cream-300 dark:border-navy-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-navy-500 dark:text-navy-400">Estimated Total</p>
                  <p className="text-xs text-navy-400 dark:text-navy-500 mt-0.5">
                    {calculateNights(bookingForm.check_in_date, bookingForm.check_out_date)} night(s)
                  </p>
                </div>
                <p className="text-xl font-bold text-navy-800 dark:text-cream-100">
                  {formatCurrency(estimatedTotal)}
                </p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-navy-700 dark:text-navy-300 mb-1.5">
              Notes
            </label>
            <textarea
              value={bookingForm.notes}
              onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
              rows={3}
              placeholder="Any special requests or notes..."
              className="w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 bg-white text-navy-800 placeholder-navy-400 border-cream-400 hover:border-cream-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-navy-800 dark:text-cream-100 dark:placeholder-navy-500 dark:border-navy-600 dark:hover:border-navy-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20"
            />
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title={`Booking ${selectedBooking?.booking_number || selectedBooking ? `#${selectedBooking?.booking_number || `BK-${String(selectedBooking?.id).padStart(4, '0')}`}` : ''}`}
        size="lg"
        footer={
          selectedBooking && (
            <div className="flex items-center gap-2 w-full">
              <Button variant="ghost" onClick={() => navigate(`/bookings/${selectedBooking.id}`)}>
                View Full Details
              </Button>
              <div className="flex-1" />
              {selectedBooking.status === 'CONFIRMED' && can('SUPER_ADMIN', 'RECEPTIONIST') && (
                <Button variant="success" leftIcon={LogIn} onClick={() => handleCheckIn(selectedBooking.id)}>
                  Check In
                </Button>
              )}
              {selectedBooking.status === 'CHECKED_IN' && can('SUPER_ADMIN', 'RECEPTIONIST', 'CASHIER') && (
                <Button variant="warning" leftIcon={LogOut} onClick={() => handleCheckOut(selectedBooking.id)}>
                  Check Out
                </Button>
              )}
              {(selectedBooking.status === 'PENDING' || selectedBooking.status === 'CONFIRMED') && can('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST') && (
                <Button variant="danger" leftIcon={Ban} onClick={() => handleCancel(selectedBooking.id)}>
                  Cancel
                </Button>
              )}
            </div>
          )
        }
      >
        {selectedBooking && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <Badge variant={STATUS_BADGE[selectedBooking.status] || 'default'} size="md">
                {formatStatusLabel(selectedBooking.status)}
              </Badge>
              <span className="text-sm text-navy-500 dark:text-navy-400">
                {selectedBooking.booking_type?.replace('_', ' ') || 'Standard'} booking
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Card className="!p-4">
                <h4 className="text-xs font-semibold text-navy-500 dark:text-navy-400 uppercase tracking-wider mb-2">Guest</h4>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                    <User size={18} className="text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="font-medium text-navy-800 dark:text-cream-100">
                      {selectedBooking.guest_name || selectedBooking.customer?.full_name || '-'}
                    </p>
                    <p className="text-xs text-navy-500 dark:text-navy-400">
                      {selectedBooking.guest_email || selectedBooking.customer?.email || ''}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="!p-4">
                <h4 className="text-xs font-semibold text-navy-500 dark:text-navy-400 uppercase tracking-wider mb-2">Room</h4>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center">
                    <BedDouble size={18} className="text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="font-medium text-navy-800 dark:text-cream-100">
                      Room {selectedBooking.room_number || selectedBooking.room?.room_number || '-'}
                    </p>
                    <p className="text-xs text-navy-500 dark:text-navy-400">
                      {selectedBooking.room_type || selectedBooking.room?.room_type || ''}
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-3 rounded-lg bg-cream-50 dark:bg-navy-800/50">
                <Clock size={16} className="mx-auto mb-1 text-navy-400" />
                <p className="text-xs text-navy-500 dark:text-navy-400">Check-in</p>
                <p className="text-sm font-semibold text-navy-800 dark:text-cream-100">
                  {formatDate(selectedBooking.check_in_date)}
                </p>
              </div>
              <div className="text-center p-3 rounded-lg bg-cream-50 dark:bg-navy-800/50">
                <Clock size={16} className="mx-auto mb-1 text-navy-400" />
                <p className="text-xs text-navy-500 dark:text-navy-400">Check-out</p>
                <p className="text-sm font-semibold text-navy-800 dark:text-cream-100">
                  {formatDate(selectedBooking.check_out_date)}
                </p>
              </div>
              <div className="text-center p-3 rounded-lg bg-cream-50 dark:bg-navy-800/50">
                <DollarSign size={16} className="mx-auto mb-1 text-navy-400" />
                <p className="text-xs text-navy-500 dark:text-navy-400">Total</p>
                <p className="text-sm font-bold text-navy-800 dark:text-cream-100">
                  {formatCurrency(selectedBooking.total_amount)}
                </p>
              </div>
            </div>

            {selectedBooking.notes && (
              <div className="p-3 rounded-lg bg-cream-50 dark:bg-navy-800/50 border border-cream-300 dark:border-navy-700">
                <p className="text-xs font-semibold text-navy-500 dark:text-navy-400 uppercase tracking-wider mb-1">Notes</p>
                <p className="text-sm text-navy-700 dark:text-navy-300">{selectedBooking.notes}</p>
              </div>
            )}

            {selectedBooking.payments && selectedBooking.payments.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-navy-700 dark:text-navy-300 mb-2">Payment History</h4>
                <div className="space-y-2">
                  {selectedBooking.payments.map((p) => (
                    <div key={p.id} className="flex items-center justify-between p-2 rounded-lg bg-cream-50 dark:bg-navy-800/50">
                      <div>
                        <p className="text-sm font-medium text-navy-800 dark:text-cream-100">{formatCurrency(p.amount)}</p>
                        <p className="text-xs text-navy-500 dark:text-navy-400">{p.payment_method?.replace(/_/g, ' ') || 'N/A'} - {formatDate(p.created_at)}</p>
                      </div>
                      <Badge variant={p.status === 'COMPLETED' ? 'success' : p.status === 'PENDING' ? 'warning' : 'danger'} size="sm">
                        {p.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

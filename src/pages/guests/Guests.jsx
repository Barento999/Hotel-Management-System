import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Edit2, Trash2, Eye, Users, Star, ShieldAlert
} from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import Modal from '../../components/ui/Modal.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Avatar from '../../components/ui/Avatar.jsx';
import SearchInput from '../../components/ui/SearchInput.jsx';
import FilterDropdown from '../../components/ui/FilterDropdown.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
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
  is_vip: false,
  is_blacklisted: false,
};

export default function Guests() {
  const { can } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCountry, setFilterCountry] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyGuestForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const fetchGuests = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (filterCountry) params.country = filterCountry;
      const res = await customerService.getAll(params);
      setGuests(Array.isArray(res.data) ? res.data : res.data?.guests || []);
    } catch {
      toast.error('Failed to load guests');
    } finally {
      setLoading(false);
    }
  }, [search, filterCountry]);

  useEffect(() => {
    fetchGuests();
  }, [fetchGuests]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterCountry, perPage]);

  const uniqueCountries = useMemo(() => {
    const countries = [...new Set(guests.map((g) => g.country).filter(Boolean))];
    return countries.map((c) => ({
      value: c,
      label: COUNTRY_OPTIONS.find((opt) => opt.value === c)?.label || c,
    }));
  }, [guests]);

  const filteredGuests = useMemo(() => {
    let result = [...guests];
    if (filterCountry) {
      result = result.filter((g) => g.country === filterCountry);
    }
    return result;
  }, [guests, filterCountry]);

  const totalPages = Math.max(1, Math.ceil(filteredGuests.length / perPage));
  const paginatedGuests = filteredGuests.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const openAdd = () => {
    setEditing(null);
    setForm(emptyGuestForm);
    setFormErrors({});
    setShowModal(true);
  };

  const openEdit = (guest) => {
    setEditing(guest.id);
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
    setFormErrors({});
    setShowModal(true);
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
    const payload = {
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
    };

    try {
      if (editing) {
        await customerService.update(editing, payload);
        toast.success('Guest updated successfully');
      } else {
        await customerService.create(payload);
        toast.success('Guest created successfully');
      }
      setShowModal(false);
      fetchGuests();
    } catch (err) {
      toast.error(err.response?.data?.error || err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this guest?')) return;
    try {
      await customerService.delete(id);
      toast.success('Guest deleted successfully');
      fetchGuests();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete guest');
    }
  };

  const tableColumns = [
    {
      key: 'full_name',
      label: 'Guest',
      sortable: true,
      render: (val, row) => (
        <div className="flex items-center gap-3">
          <Avatar name={val} size="sm" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-navy-900 dark:text-cream-100">{val}</span>
              {row.is_vip && (
                <Badge variant="warning" size="sm">
                  <Star size={10} /> VIP
                </Badge>
              )}
              {row.is_blacklisted && (
                <Badge variant="danger" size="sm">
                  <ShieldAlert size={10} /> Blacklisted
                </Badge>
              )}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      label: 'Email',
      sortable: true,
      render: (val) => (
        <span className="text-navy-500 dark:text-navy-400">{val || '-'}</span>
      ),
    },
    {
      key: 'phone',
      label: 'Phone',
      sortable: true,
    },
    {
      key: 'id_type',
      label: 'ID Type',
      sortable: true,
      render: (val) => (
        <span className="capitalize">{val?.replace(/_/g, ' ') || '-'}</span>
      ),
    },
    {
      key: 'country',
      label: 'Country',
      sortable: true,
      render: (val) => {
        const country = COUNTRY_OPTIONS.find((c) => c.value === val);
        return <span>{country?.label || val || '-'}</span>;
      },
    },
    {
      key: 'loyalty_points',
      label: 'Points',
      sortable: true,
      render: (val) => (
        <span className="font-medium">{val || 0}</span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      width: 'w-32',
      render: (_, row) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/guests/${row.id}`)} title="View Details">
            <Eye size={14} />
          </Button>
          {can('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST') && (
            <Button variant="ghost" size="sm" onClick={() => openEdit(row)} title="Edit">
              <Edit2 size={14} />
            </Button>
          )}
          {can('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST') && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDelete(row.id)}
              title="Delete"
              className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              <Trash2 size={14} />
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
          <h1 className="text-2xl font-bold text-navy-900 dark:text-cream-100">Guests</h1>
          <p className="text-navy-500 dark:text-navy-400 text-sm mt-1">Manage guest profiles and loyalty</p>
        </div>
        {can('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST') && (
          <Button leftIcon={Plus} onClick={openAdd}>
            Add Guest
          </Button>
        )}
      </div>

      <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by name, email, or phone..."
            className="flex-1 min-w-0"
          />
          <FilterDropdown
            label="Country"
            options={uniqueCountries.length > 0 ? uniqueCountries : COUNTRY_OPTIONS}
            value={filterCountry}
            onChange={setFilterCountry}
            placeholder="All Countries"
          />
        </div>
      </div>

      <div className="hidden md:block">
        <DataTable
          columns={tableColumns}
          data={paginatedGuests}
          loading={loading}
          emptyIcon={Users}
          emptyTitle="No guests found"
          emptyDescription={
            search || filterCountry
              ? 'Try adjusting your search or filters'
              : 'Add your first guest to get started'
          }
          onRowClick={(row) => navigate(`/guests/${row.id}`)}
        />
      </div>

      <div className="md:hidden space-y-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 p-4 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-cream-200 dark:bg-navy-700 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-cream-200 dark:bg-navy-700 rounded w-1/3" />
                  <div className="h-3 bg-cream-200 dark:bg-navy-700 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))
        ) : paginatedGuests.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No guests found"
            description={
              search || filterCountry
                ? 'Try adjusting your search or filters'
                : 'Add your first guest to get started'
            }
            actionLabel={!search && !filterCountry && can('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST') ? 'Add Guest' : undefined}
            onAction={!search && !filterCountry && can('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST') ? openAdd : undefined}
          />
        ) : (
          paginatedGuests.map((guest) => (
            <div
              key={guest.id}
              className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 p-4 cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => navigate(`/guests/${guest.id}`)}
            >
              <div className="flex items-center gap-3">
                <Avatar name={guest.full_name} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-navy-900 dark:text-cream-100 truncate">
                      {guest.full_name}
                    </p>
                    {guest.is_vip && (
                      <Badge variant="warning" size="sm">
                        <Star size={10} /> VIP
                      </Badge>
                    )}
                    {guest.is_blacklisted && (
                      <Badge variant="danger" size="sm">
                        <ShieldAlert size={10} />
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-navy-500 dark:text-navy-400 truncate">
                    {guest.email || guest.phone || '-'}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-navy-400 dark:text-navy-500">
                    {guest.loyalty_points || 0} pts
                  </p>
                  {can('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST') && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEdit(guest);
                      }}
                    >
                      <Edit2 size={14} />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {filteredGuests.length > 0 && (
        <div className="flex items-center justify-between pt-2">
          <span className="text-sm text-navy-500 dark:text-navy-400">
            {filteredGuests.length} guest{filteredGuests.length !== 1 ? 's' : ''} found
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
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? 'Edit Guest' : 'Add Guest'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={handleSubmit} loading={submitting}>
              {editing ? 'Update Guest' : 'Create Guest'}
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
              placeholder="John Smith"
              required
              error={formErrors.full_name}
              className="sm:col-span-2"
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="john@example.com"
              error={formErrors.email}
            />
            <Input
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+1 (555) 123-4567"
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
              placeholder="AB1234567"
            />
            <Input
              label="Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="123 Main Street"
              className="sm:col-span-2"
            />
            <Input
              label="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="New York"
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
                placeholder="Jane Smith"
              />
              <Input
                label="Contact Phone"
                value={form.emergency_contact_phone}
                onChange={(e) => setForm({ ...form, emergency_contact_phone: e.target.value })}
                placeholder="+1 (555) 987-6543"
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

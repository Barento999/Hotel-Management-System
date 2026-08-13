import { useState, useEffect, useMemo } from 'react';
import { Plus, Edit2, Trash2, BedDouble, LayoutGrid, List, X, Users, Ruler, Cigarette, Tag, Building2, DollarSign, Hash, FileText, Star } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import DataTable from '../../components/ui/DataTable';
import Badge from '../../components/ui/Badge';
import SearchInput from '../../components/ui/SearchInput';
import FilterDropdown from '../../components/ui/FilterDropdown';
import Pagination from '../../components/ui/Pagination';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import roomService from '../../services/roomService';
import roomTypeService from '../../services/roomTypeService';

const statusOptions = [
  { value: 'available', label: 'Available' },
  { value: 'occupied', label: 'Occupied' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'reserved', label: 'Reserved' },
  { value: 'cleaning', label: 'Cleaning' },
];

const statusBadge = {
  available: 'success',
  occupied: 'danger',
  maintenance: 'warning',
  info: 'info',
  reserved: 'info',
  cleaning: 'purple',
};

const bedTypeOptions = [
  { value: 'single', label: 'Single' },
  { value: 'double', label: 'Double' },
  { value: 'queen', label: 'Queen' },
  { value: 'king', label: 'King' },
  { value: 'twin', label: 'Twin' },
];

const amenityList = [
  'wifi', 'tv', 'ac', 'minibar', 'jacuzzi', 'balcony',
  'kitchen', 'private_pool', 'butler', 'coffee_maker',
  'safe', 'iron', 'hair_dryer', 'bathrobe', 'slippers',
  'ocean_view', 'city_view', 'room_service', 'non_smoking', 'handicap_accessible',
];

const emptyForm = {
  room_number: '',
  room_type_id: '',
  floor: 1,
  price_per_night: '',
  capacity: 1,
  status: 'available',
  description: '',
  bed_type: 'single',
  room_size: '',
  smoking_allowed: false,
  discount: '',
  seasonal_price: '',
  amenities: [],
};

export default function Rooms() {
  const { can } = useAuth();
  const toast = useToast();

  const [rooms, setRooms] = useState([]);
  const [roomTypes, setRoomTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterFloor, setFilterFloor] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchRooms();
    fetchRoomTypes();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterStatus, filterType, filterFloor, perPage]);

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const res = await roomService.getAll();
      setRooms(Array.isArray(res.data) ? res.data : res.data?.rooms || []);
    } catch (err) {
      toast.error('Failed to load rooms');
    } finally {
      setLoading(false);
    }
  };

  const fetchRoomTypes = async () => {
    try {
      const res = await roomTypeService.getAll();
      setRoomTypes(Array.isArray(res.data) ? res.data : res.data?.room_types || []);
    } catch {
      /* silently fail — types are supplementary */
    }
  };

  const filteredRooms = useMemo(() => {
    let result = [...rooms];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((r) => r.room_number?.toLowerCase().includes(q) || r.room_type?.toLowerCase().includes(q));
    }
    if (filterStatus) {
      result = result.filter((r) => r.status === filterStatus);
    }
    if (filterType) {
      result = result.filter((r) => {
        const typeName = r.room_type || r.room_type_name || '';
        return typeName.toLowerCase() === filterType.toLowerCase();
      });
    }
    if (filterFloor) {
      result = result.filter((r) => String(r.floor) === String(filterFloor));
    }
    return result;
  }, [rooms, search, filterStatus, filterType, filterFloor]);

  const totalPages = Math.max(1, Math.ceil(filteredRooms.length / perPage));
  const paginatedRooms = filteredRooms.slice((currentPage - 1) * perPage, currentPage * perPage);

  const uniqueFloors = useMemo(() => {
    const floors = [...new Set(rooms.map((r) => r.floor).filter(Boolean))].sort((a, b) => a - b);
    return floors.map((f) => ({ value: String(f), label: `Floor ${f}` }));
  }, [rooms]);

  const str = (val) => typeof val === 'object' ? (val?.name || val?.full_name || val?.room_number || '') : String(val || '');

  const uniqueTypes = useMemo(() => {
    const raw = rooms.map((r) => str(r.room_type || r.room_type_name)).filter(Boolean);
    const types = [...new Set(raw)].sort();
    return types.map((t) => ({ value: t, label: t.charAt(0).toUpperCase() + t.slice(1) }));
  }, [rooms]);

  const hasFilters = search || filterStatus || filterType || filterFloor;

  const clearFilters = () => {
    setSearch('');
    setFilterStatus('');
    setFilterType('');
    setFilterFloor('');
  };

  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyForm, amenities: [] });
    setFormErrors({});
    setShowModal(true);
  };

  const openEdit = (room) => {
    setEditing(room.id);
    setForm({
      room_number: room.room_number || '',
      room_type_id: room.room_type_id || '',
      floor: room.floor || 1,
      price_per_night: room.price_per_night || '',
      capacity: room.capacity || 1,
      status: room.status || 'available',
      description: room.description || '',
      bed_type: room.bed_type || 'single',
      room_size: room.room_size || '',
      smoking_allowed: room.smoking_allowed || false,
      discount: room.discount || '',
      seasonal_price: room.seasonal_price || '',
      amenities: room.amenities || [],
    });
    setFormErrors({});
    setShowModal(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!form.room_number.trim()) errors.room_number = 'Room number is required';
    if (!form.floor || form.floor < 1) errors.floor = 'Floor must be at least 1';
    if (!form.price_per_night || parseFloat(form.price_per_night) < 0) errors.price_per_night = 'Valid price is required';
    if (!form.capacity || form.capacity < 1) errors.capacity = 'Capacity must be at least 1';
    if (form.discount && (parseFloat(form.discount) < 0 || parseFloat(form.discount) > 100)) errors.discount = 'Discount must be 0-100';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    const payload = {
      room_number: form.room_number.trim(),
      room_type_id: form.room_type_id || null,
      room_type: roomTypes.find((t) => t.id === form.room_type_id)?.name || '',
      floor: parseInt(form.floor),
      price_per_night: parseFloat(form.price_per_night),
      capacity: parseInt(form.capacity),
      status: form.status,
      description: form.description.trim(),
      bed_type: form.bed_type,
      room_size: form.room_size ? parseFloat(form.room_size) : null,
      smoking_allowed: form.smoking_allowed,
      discount: form.discount ? parseFloat(form.discount) : 0,
      seasonal_price: form.seasonal_price ? parseFloat(form.seasonal_price) : null,
      amenities: form.amenities,
    };

    try {
      if (editing) {
        await roomService.update(editing, payload);
        toast.success('Room updated successfully');
      } else {
        await roomService.create(payload);
        toast.success('Room created successfully');
      }
      setShowModal(false);
      fetchRooms();
    } catch (err) {
      toast.error(err.response?.data?.error || err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this room?')) return;
    try {
      await roomService.delete(id);
      toast.success('Room deleted successfully');
      fetchRooms();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete room');
    }
  };

  const toggleAmenity = (amenity) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const formatPrice = (val) => `$${parseFloat(val || 0).toFixed(2)}`;

  const roomTypeLabel = (room) => str(room.room_type || room.room_type_name || '-');

  const tableColumns = [
    {
      key: 'room_number',
      label: 'Room #',
      sortable: true,
      render: (val, row) => {
        const num = typeof val === 'object' ? '' : val;
        return (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <BedDouble size={16} className="text-blue-600 dark:text-blue-400" />
            </div>
            <span className="font-semibold">{num || '-'}</span>
          </div>
        );
      },
    },
    { key: 'room_type', label: 'Type', sortable: true, render: (val, row) => <Badge variant="info" size="sm">{roomTypeLabel(row)}</Badge> },
    { key: 'floor', label: 'Floor', sortable: true, render: (val) => <span>{typeof val === 'object' ? '-' : val}</span> },
    { key: 'price_per_night', label: 'Price/Night', sortable: true, render: (val) => <span className="font-medium">{typeof val === 'object' ? '-' : formatPrice(val)}</span> },
    { key: 'capacity', label: 'Capacity', sortable: true, render: (val) => <span>{typeof val === 'object' ? '-' : `${val} guests`}</span> },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (val) => {
        const status = str(val);
        const display = status ? status.charAt(0).toUpperCase() + status.slice(1) : '-';
        return <Badge variant={statusBadge[status] || 'default'} dot>{display}</Badge>;
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex items-center gap-1">
          {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
            <Button variant="ghost" size="sm" onClick={() => openEdit(row)}>
              <Edit2 size={14} />
            </Button>
          )}
          {can('SUPER_ADMIN') && (
            <Button variant="ghost" size="sm" onClick={() => handleDelete(row.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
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
          <h1 className="text-2xl font-bold text-navy-800 dark:text-cream-100">Rooms</h1>
          <p className="text-sm text-cream-600 dark:text-navy-400 mt-1">Manage hotel rooms, availability, and pricing</p>
        </div>
        {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
          <Button leftIcon={Plus} onClick={openAdd}>
            Add Room
          </Button>
        )}
      </div>

      <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-300 dark:border-navy-700 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by room number..."
            className="flex-1 min-w-0"
          />
          <FilterDropdown
            label="Status"
            options={statusOptions}
            value={filterStatus}
            onChange={setFilterStatus}
            placeholder="All Status"
          />
          <FilterDropdown
            label="Type"
            options={uniqueTypes}
            value={filterType}
            onChange={setFilterType}
            placeholder="All Types"
          />
          <FilterDropdown
            label="Floor"
            options={uniqueFloors}
            value={filterFloor}
            onChange={setFilterFloor}
            placeholder="All Floors"
          />
          {hasFilters && (
            <Button variant="ghost" size="sm" leftIcon={X} onClick={clearFilters}>
              Clear
            </Button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-navy-500 dark:text-navy-400">
          {filteredRooms.length} room{filteredRooms.length !== 1 ? 's' : ''} found
        </p>
        <div className="flex items-center gap-1 bg-white dark:bg-navy-800 border border-cream-300 dark:border-navy-700 rounded-lg p-1">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 'text-navy-400 hover:text-navy-600 dark:hover:text-navy-300'}`}
          >
            <LayoutGrid size={18} />
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`p-1.5 rounded-md transition-colors ${viewMode === 'table' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 'text-navy-400 hover:text-navy-600 dark:hover:text-navy-300'}`}
          >
            <List size={18} />
          </button>
        </div>
      </div>

      {loading ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white dark:bg-navy-800 rounded-xl border border-cream-300 dark:border-navy-700 p-5 animate-pulse space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-cream-200 dark:bg-navy-700 rounded-lg" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-cream-200 dark:bg-navy-700 rounded w-1/3" />
                    <div className="h-3 bg-cream-200 dark:bg-navy-700 rounded w-1/2" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-3 bg-cream-200 dark:bg-navy-700 rounded w-full" />
                  <div className="h-3 bg-cream-200 dark:bg-navy-700 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <LoadingSkeleton rows={5} columns={7} />
        )
      ) : filteredRooms.length === 0 ? (
        <EmptyState
          icon={BedDouble}
          title="No rooms found"
          description={hasFilters ? 'Try adjusting your search or filters' : 'Get started by adding your first room'}
          actionLabel={!hasFilters && can('SUPER_ADMIN', 'HOTEL_MANAGER') ? 'Add Room' : undefined}
          onAction={!hasFilters && can('SUPER_ADMIN', 'HOTEL_MANAGER') ? openAdd : undefined}
        />
      ) : viewMode === 'grid' ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {paginatedRooms.map((room) => (
              <div
                key={room.id}
                className="bg-white dark:bg-navy-800 rounded-xl border border-cream-300 dark:border-navy-700 shadow-sm hover:shadow-md transition-all duration-200 p-5 flex flex-col"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                      <BedDouble size={20} className="text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-navy-800 dark:text-cream-100">{str(room.room_number)}</h3>
                      <Badge variant="info" size="sm">{roomTypeLabel(room)}</Badge>
                    </div>
                  </div>
                  <Badge variant={statusBadge[room.status] || 'default'} dot size="sm">
                    {str(room.status).charAt(0).toUpperCase() + str(room.status).slice(1) || '-'}
                  </Badge>
                </div>

                <div className="flex-1 space-y-2.5 text-sm mb-4">
                  <div className="flex items-center gap-2 text-navy-600 dark:text-navy-400">
                    <Building2 size={14} />
                    <span>Floor {str(room.floor)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-navy-600 dark:text-navy-400">
                    <DollarSign size={14} />
                    <span className="font-semibold text-navy-800 dark:text-cream-100">{formatPrice(str(room.price_per_night))}</span>
                    <span className="text-navy-400">/ night</span>
                  </div>
                  <div className="flex items-center gap-2 text-navy-600 dark:text-navy-400">
                    <Users size={14} />
                    <span>{str(room.capacity) || '0'} guest{str(room.capacity) !== '1' ? 's' : ''}</span>
                  </div>
                  {room.room_size && (
                    <div className="flex items-center gap-2 text-navy-600 dark:text-navy-400">
                      <Ruler size={14} />
                      <span>{str(room.room_size)} sq ft</span>
                    </div>
                  )}
                  {room.bed_type && (
                    <div className="flex items-center gap-2 text-navy-600 dark:text-navy-400">
                      <Hash size={14} />
                      <span className="capitalize">{str(room.bed_type)} bed</span>
                    </div>
                  )}
                </div>

                {room.amenities && room.amenities.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {room.amenities.slice(0, 3).map((a) => (
                      <span
                        key={a}
                        className="px-2 py-0.5 text-xs rounded-full bg-cream-100 dark:bg-navy-700 text-navy-600 dark:text-navy-400"
                      >
                        {a.replace(/_/g, ' ')}
                      </span>
                    ))}
                    {room.amenities.length > 3 && (
                      <span className="px-2 py-0.5 text-xs rounded-full bg-cream-100 dark:bg-navy-700 text-navy-500 dark:text-navy-400">
                        +{room.amenities.length - 3} more
                      </span>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-3 border-t border-cream-100 dark:border-navy-700">
                  {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
                    <Button variant="ghost" size="sm" leftIcon={Edit2} className="flex-1" onClick={() => openEdit(room)}>
                      Edit
                    </Button>
                  )}
                  {can('SUPER_ADMIN') && (
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={Trash2}
                      className="flex-1 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                      onClick={() => handleDelete(room.id)}
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <span className="text-sm text-navy-500 dark:text-navy-400">
                Page {currentPage} of {totalPages}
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
                <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <DataTable columns={tableColumns} data={paginatedRooms} />
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <span className="text-sm text-navy-500 dark:text-navy-400">
                Page {currentPage} of {totalPages}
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
                <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
              </div>
            </div>
          )}
        </>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? 'Edit Room' : 'Add Room'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={handleSubmit} loading={submitting}>
              {editing ? 'Update Room' : 'Create Room'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Room Number"
              value={form.room_number}
              onChange={(e) => setForm({ ...form, room_number: e.target.value })}
              placeholder="e.g. 101"
              required
              error={formErrors.room_number}
            />
            <Select
              label="Room Type"
              options={roomTypes.map((t) => ({ value: t.id, label: t.name }))}
              value={form.room_type_id}
              onChange={(e) => setForm({ ...form, room_type_id: e.target.value })}
              placeholder="Select type"
            />
            <Input
              label="Floor"
              type="number"
              min="1"
              value={form.floor}
              onChange={(e) => setForm({ ...form, floor: e.target.value })}
              required
              error={formErrors.floor}
            />
            <Input
              label="Price per Night ($)"
              type="number"
              step="0.01"
              min="0"
              value={form.price_per_night}
              onChange={(e) => setForm({ ...form, price_per_night: e.target.value })}
              required
              error={formErrors.price_per_night}
            />
            <Input
              label="Capacity"
              type="number"
              min="1"
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              required
              error={formErrors.capacity}
            />
            <Select
              label="Status"
              options={statusOptions}
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            />
            <Select
              label="Bed Type"
              options={bedTypeOptions}
              value={form.bed_type}
              onChange={(e) => setForm({ ...form, bed_type: e.target.value })}
            />
            <Input
              label="Room Size (sq ft)"
              type="number"
              min="0"
              value={form.room_size}
              onChange={(e) => setForm({ ...form, room_size: e.target.value })}
              placeholder="e.g. 350"
            />
            <Input
              label="Discount (%)"
              type="number"
              min="0"
              max="100"
              value={form.discount}
              onChange={(e) => setForm({ ...form, discount: e.target.value })}
              placeholder="0"
              error={formErrors.discount}
            />
            <Input
              label="Seasonal Price ($)"
              type="number"
              step="0.01"
              min="0"
              value={form.seasonal_price}
              onChange={(e) => setForm({ ...form, seasonal_price: e.target.value })}
              placeholder="Optional"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-navy-700 dark:text-navy-300 mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              placeholder="Room description..."
              className="w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 bg-white text-navy-800 placeholder-navy-400 border-cream-400 hover:border-cream-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-navy-800 dark:text-cream-100 dark:placeholder-navy-500 dark:border-navy-600 dark:hover:border-navy-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg border border-cream-300 dark:border-navy-700 bg-cream-50 dark:bg-navy-800/50">
            <div>
              <p className="text-sm font-medium text-navy-700 dark:text-navy-300">Smoking Allowed</p>
              <p className="text-xs text-navy-500 dark:text-navy-400">Allow smoking in this room</p>
            </div>
            <button
              type="button"
              onClick={() => setForm({ ...form, smoking_allowed: !form.smoking_allowed })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.smoking_allowed ? 'bg-blue-600' : 'bg-navy-300 dark:bg-navy-600'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${form.smoking_allowed ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-navy-700 dark:text-navy-300 mb-2">Amenities</label>
            <div className="flex flex-wrap gap-2">
              {amenityList.map((amenity) => (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => toggleAmenity(amenity)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-150 ${
                    form.amenities.includes(amenity)
                      ? 'bg-blue-100 border-blue-300 text-blue-700 dark:bg-blue-900/30 dark:border-blue-600 dark:text-blue-400'
                      : 'bg-white border-cream-300 text-navy-600 hover:bg-cream-50 dark:bg-navy-800 dark:border-navy-600 dark:text-navy-400 dark:hover:bg-navy-700'
                  }`}
                >
                  {amenity.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}

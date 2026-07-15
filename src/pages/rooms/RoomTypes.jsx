import { useState, useEffect, useMemo } from 'react';
import { Plus, Edit2, Trash2, Tag, Users, BedDouble, Ruler, DollarSign, Layers } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import SearchInput from '../../components/ui/SearchInput';
import Pagination from '../../components/ui/Pagination';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import roomTypeService from '../../services/roomTypeService';

const bedTypeOptions = [
  { value: 'single', label: 'Single' },
  { value: 'double', label: 'Double' },
  { value: 'queen', label: 'Queen' },
  { value: 'king', label: 'King' },
  { value: 'twin', label: 'Twin' },
];

const emptyForm = {
  name: '',
  description: '',
  base_price: '',
  capacity: 1,
  bed_type: 'single',
  room_size: '',
  amenities: '',
  is_active: true,
};

export default function RoomTypes() {
  const { user } = useAuth();
  const toast = useToast();

  const [roomTypes, setRoomTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchRoomTypes();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, perPage]);

  const fetchRoomTypes = async () => {
    setLoading(true);
    try {
      const res = await roomTypeService.getAll();
      setRoomTypes(Array.isArray(res.data) ? res.data : res.data?.room_types || []);
    } catch (err) {
      toast.error('Failed to load room types');
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    if (!search) return roomTypes;
    const q = search.toLowerCase();
    return roomTypes.filter(
      (rt) =>
        rt.name?.toLowerCase().includes(q) ||
        rt.description?.toLowerCase().includes(q) ||
        rt.bed_type?.toLowerCase().includes(q)
    );
  }, [roomTypes, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyForm });
    setFormErrors({});
    setShowModal(true);
  };

  const openEdit = (rt) => {
    setEditing(rt.id);
    setForm({
      name: rt.name || '',
      description: rt.description || '',
      base_price: rt.base_price || '',
      capacity: rt.capacity || 1,
      bed_type: rt.bed_type || 'single',
      room_size: rt.room_size || '',
      amenities: rt.amenities || '',
      is_active: rt.is_active !== undefined ? rt.is_active : true,
    });
    setFormErrors({});
    setShowModal(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Name is required';
    if (!form.base_price || parseFloat(form.base_price) < 0) errors.base_price = 'Valid price is required';
    if (!form.capacity || form.capacity < 1) errors.capacity = 'Capacity must be at least 1';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      base_price: parseFloat(form.base_price),
      capacity: parseInt(form.capacity),
      bed_type: form.bed_type,
      room_size: form.room_size ? parseFloat(form.room_size) : null,
      amenities: form.amenities.trim(),
      is_active: form.is_active,
    };

    try {
      if (editing) {
        await roomTypeService.update(editing, payload);
        toast.success('Room type updated successfully');
      } else {
        await roomTypeService.create(payload);
        toast.success('Room type created successfully');
      }
      setShowModal(false);
      fetchRoomTypes();
    } catch (err) {
      toast.error(err.response?.data?.error || err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this room type?')) return;
    try {
      await roomTypeService.delete(id);
      toast.success('Room type deleted');
      fetchRoomTypes();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete room type');
    }
  };

  const formatPrice = (val) => `$${parseFloat(val || 0).toFixed(2)}`;

  const parseAmenities = (amenities) => {
    if (Array.isArray(amenities)) return amenities;
    if (typeof amenities === 'string' && amenities.trim()) {
      return amenities.split(',').map((a) => a.trim()).filter(Boolean);
    }
    return [];
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Room Types</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Define and manage room categories and pricing</p>
        </div>
        <Button leftIcon={Plus} onClick={openAdd}>
          Add Room Type
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search by name, description, or bed type..."
        />
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {filtered.length} room type{filtered.length !== 1 ? 's' : ''} found
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 animate-pulse space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-xl" />
                <div className="space-y-2 flex-1">
                  <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
                  <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-2/3" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-full" />
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No room types found"
          description={search ? 'Try adjusting your search' : 'Create your first room type to get started'}
          actionLabel={!search ? 'Add Room Type' : undefined}
          onAction={!search ? openAdd : undefined}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginated.map((rt) => (
              <div
                key={rt.id}
                className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all duration-200 p-6 flex flex-col"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                      <Layers size={22} className="text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100">{rt.name}</h3>
                      <Badge variant={rt.is_active ? 'success' : 'danger'} size="sm" dot>
                        {rt.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </div>
                </div>

                {rt.description && (
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">{rt.description}</p>
                )}

                <div className="flex-1 space-y-2.5 text-sm mb-4">
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                    <DollarSign size={15} className="text-emerald-500" />
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{formatPrice(rt.base_price)}</span>
                    <span className="text-slate-400">/ night base</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                    <Users size={15} className="text-blue-500" />
                    <span>{rt.capacity} guest{rt.capacity !== 1 ? 's' : ''} capacity</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                    <BedDouble size={15} className="text-amber-500" />
                    <span className="capitalize">{rt.bed_type} bed</span>
                  </div>
                  {rt.room_size && (
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                      <Ruler size={15} className="text-violet-500" />
                      <span>{rt.room_size} sq ft</span>
                    </div>
                  )}
                </div>

                {rt.amenities && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {parseAmenities(rt.amenities).slice(0, 4).map((a, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 text-xs rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400"
                      >
                        {a.replace(/_/g, ' ')}
                      </span>
                    ))}
                    {parseAmenities(rt.amenities).length > 4 && (
                      <span className="px-2 py-0.5 text-xs rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
                        +{parseAmenities(rt.amenities).length - 4} more
                      </span>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-700">
                  <Button variant="ghost" size="sm" leftIcon={Edit2} className="flex-1" onClick={() => openEdit(rt)}>
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={Trash2}
                    className="flex-1 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                    onClick={() => handleDelete(rt.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <span className="text-sm text-slate-500 dark:text-slate-400">
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex items-center gap-3">
                <select
                  value={perPage}
                  onChange={(e) => setPerPage(Number(e.target.value))}
                  className="text-sm border border-slate-300 dark:border-slate-600 rounded-lg px-2 py-1 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300"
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
        title={editing ? 'Edit Room Type' : 'Add Room Type'}
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={handleSubmit} loading={submitting}>
              {editing ? 'Update' : 'Create'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Deluxe Suite"
            required
            error={formErrors.name}
          />

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              placeholder="Describe this room type..."
              className="w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 bg-white text-slate-900 placeholder-slate-400 border-slate-300 hover:border-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500 dark:border-slate-600 dark:hover:border-slate-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Base Price ($/night)"
              type="number"
              step="0.01"
              min="0"
              value={form.base_price}
              onChange={(e) => setForm({ ...form, base_price: e.target.value })}
              required
              error={formErrors.base_price}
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
              placeholder="e.g. 400"
            />
          </div>

          <Input
            label="Amenities"
            value={form.amenities}
            onChange={(e) => setForm({ ...form, amenities: e.target.value })}
            placeholder="Comma-separated, e.g. wifi, tv, ac, minibar"
          />

          <div className="flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Active</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Show this room type in the system</p>
            </div>
            <button
              type="button"
              onClick={() => setForm({ ...form, is_active: !form.is_active })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.is_active ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${form.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

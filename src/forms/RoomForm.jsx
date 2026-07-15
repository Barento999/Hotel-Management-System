import { useState } from 'react';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import { BED_TYPES } from '../constants/forms';
import { ROOM_STATUSES } from '../constants/index';

const defaultValues = {
  roomNumber: '',
  roomTypeId: '',
  floor: '',
  status: '',
  description: '',
  maxCapacity: '',
  bedType: '',
  roomSize: '',
  smokingAllowed: false,
  discount: '',
};

export default function RoomForm({ roomTypes = [], onSubmit, onCancel, loading = false, initialData }) {
  const [formData, setFormData] = useState({ ...defaultValues, ...initialData });
  const [errors, setErrors] = useState({});

  const roomTypeOptions = roomTypes.map((rt) => ({ value: rt.id, label: rt.name }));
  const statusOptions = ROOM_STATUSES.map((s) => ({ value: s.value, label: s.label }));
  const bedTypeOptions = BED_TYPES.map((b) => ({ value: b.value, label: b.label }));

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.roomNumber.trim()) newErrors.roomNumber = 'Room number is required';
    if (!formData.roomTypeId) newErrors.roomTypeId = 'Room type is required';
    if (!formData.floor) newErrors.floor = 'Floor is required';
    if (!formData.status) newErrors.status = 'Status is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit({
        ...formData,
        floor: parseInt(formData.floor, 10) || 0,
        maxCapacity: parseInt(formData.maxCapacity, 10) || 1,
        roomSize: parseFloat(formData.roomSize) || 0,
        discount: formData.discount ? parseFloat(formData.discount) : 0,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Room Number"
          name="roomNumber"
          value={formData.roomNumber}
          onChange={handleChange}
          placeholder="e.g. 101"
          required
          error={errors.roomNumber}
        />
        <Select
          label="Room Type"
          name="roomTypeId"
          value={formData.roomTypeId}
          onChange={handleChange}
          options={roomTypeOptions}
          placeholder="Select room type"
          required
          error={errors.roomTypeId}
        />
        <Input
          label="Floor"
          name="floor"
          type="number"
          min="0"
          value={formData.floor}
          onChange={handleChange}
          placeholder="e.g. 1"
          required
          error={errors.floor}
        />
        <Select
          label="Status"
          name="status"
          value={formData.status}
          onChange={handleChange}
          options={statusOptions}
          placeholder="Select status"
          required
          error={errors.status}
        />
        <Input
          label="Max Capacity"
          name="maxCapacity"
          type="number"
          min="1"
          value={formData.maxCapacity}
          onChange={handleChange}
          placeholder="e.g. 2"
        />
        <Select
          label="Bed Type"
          name="bedType"
          value={formData.bedType}
          onChange={handleChange}
          options={bedTypeOptions}
          placeholder="Select bed type"
        />
        <Input
          label="Room Size (m²)"
          name="roomSize"
          type="number"
          min="0"
          step="0.1"
          value={formData.roomSize}
          onChange={handleChange}
          placeholder="e.g. 25.5"
        />
        <Input
          label="Discount (%)"
          name="discount"
          type="number"
          min="0"
          max="100"
          value={formData.discount}
          onChange={handleChange}
          placeholder="0"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Room description"
          rows={3}
          className="w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 bg-white text-slate-900 placeholder-slate-400 border-slate-300 hover:border-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500 dark:border-slate-600 dark:hover:border-slate-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20"
        />
      </div>
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          name="smokingAllowed"
          checked={formData.smokingAllowed}
          onChange={handleChange}
          className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700"
        />
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Smoking Allowed</span>
      </label>
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button variant="ghost" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {initialData ? 'Update Room' : 'Create Room'}
        </Button>
      </div>
    </form>
  );
}

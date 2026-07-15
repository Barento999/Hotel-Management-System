import { useState } from 'react';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import { BOOKING_TYPES } from '../constants/index';

const defaultValues = {
  customerId: '',
  roomId: '',
  checkInDate: '',
  checkOutDate: '',
  bookingType: '',
  discount: '',
  notes: '',
};

export default function BookingForm({ guests = [], rooms = [], onSubmit, onCancel, loading = false }) {
  const [formData, setFormData] = useState(defaultValues);
  const [errors, setErrors] = useState({});

  const guestOptions = guests.map((g) => ({ value: g.id, label: g.fullName || g.name }));
  const roomOptions = rooms.map((r) => ({ value: r.id, label: `Room ${r.roomNumber}` }));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.customerId) newErrors.customerId = 'Guest is required';
    if (!formData.roomId) newErrors.roomId = 'Room is required';
    if (!formData.checkInDate) newErrors.checkInDate = 'Check-in date is required';
    if (!formData.checkOutDate) newErrors.checkOutDate = 'Check-out date is required';
    if (formData.checkInDate && formData.checkOutDate && formData.checkOutDate <= formData.checkInDate) {
      newErrors.checkOutDate = 'Check-out must be after check-in';
    }
    if (!formData.bookingType) newErrors.bookingType = 'Booking type is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit({
        ...formData,
        discount: formData.discount ? parseFloat(formData.discount) : 0,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Guest"
          name="customerId"
          value={formData.customerId}
          onChange={handleChange}
          options={guestOptions}
          placeholder="Select guest"
          required
          error={errors.customerId}
        />
        <Select
          label="Room"
          name="roomId"
          value={formData.roomId}
          onChange={handleChange}
          options={roomOptions}
          placeholder="Select room"
          required
          error={errors.roomId}
        />
        <Input
          label="Check-in Date"
          name="checkInDate"
          type="date"
          value={formData.checkInDate}
          onChange={handleChange}
          required
          error={errors.checkInDate}
        />
        <Input
          label="Check-out Date"
          name="checkOutDate"
          type="date"
          value={formData.checkOutDate}
          onChange={handleChange}
          min={formData.checkInDate || undefined}
          required
          error={errors.checkOutDate}
        />
        <Select
          label="Booking Type"
          name="bookingType"
          value={formData.bookingType}
          onChange={handleChange}
          options={BOOKING_TYPES}
          placeholder="Select type"
          required
          error={errors.bookingType}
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
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Notes</label>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          placeholder="Additional notes"
          rows={3}
          className="w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 bg-white text-slate-900 placeholder-slate-400 border-slate-300 hover:border-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500 dark:border-slate-600 dark:hover:border-slate-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20"
        />
      </div>
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button variant="ghost" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          Create Booking
        </Button>
      </div>
    </form>
  );
}

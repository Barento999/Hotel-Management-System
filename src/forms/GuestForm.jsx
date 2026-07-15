import { useState } from 'react';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import { COUNTRIES } from '../constants/forms';

const defaultValues = {
  fullName: '',
  email: '',
  phone: '',
  passport: '',
  nationalId: '',
  address: '',
  city: '',
  country: '',
  notes: '',
};

export default function GuestForm({ initialData, onSubmit, onCancel, loading = false }) {
  const [formData, setFormData] = useState({ ...defaultValues, ...initialData });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email format';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Full Name"
          name="fullName"
          value={formData.fullName}
          onChange={handleChange}
          placeholder="Enter full name"
          required
          error={errors.fullName}
        />
        <Input
          label="Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter email address"
          required
          error={errors.email}
        />
        <Input
          label="Phone"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          placeholder="Enter phone number"
          required
          error={errors.phone}
        />
        <Input
          label="Passport"
          name="passport"
          value={formData.passport}
          onChange={handleChange}
          placeholder="Enter passport number"
        />
        <Input
          label="National ID"
          name="nationalId"
          value={formData.nationalId}
          onChange={handleChange}
          placeholder="Enter national ID"
        />
        <Select
          label="Country"
          name="country"
          value={formData.country}
          onChange={handleChange}
          options={COUNTRIES}
          placeholder="Select country"
        />
      </div>
      <Input
        label="Address"
        name="address"
        value={formData.address}
        onChange={handleChange}
        placeholder="Enter address"
      />
      <Input
        label="City"
        name="city"
        value={formData.city}
        onChange={handleChange}
        placeholder="Enter city"
      />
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
          {initialData ? 'Update Guest' : 'Create Guest'}
        </Button>
      </div>
    </form>
  );
}

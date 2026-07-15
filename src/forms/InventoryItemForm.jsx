import { useState } from 'react';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';

const defaultValues = {
  name: '',
  description: '',
  sku: '',
  categoryId: '',
  quantity: '',
  unit: '',
  minimumStock: '',
  unitCost: '',
};

export default function InventoryItemForm({ categories = [], onSubmit, onCancel, loading = false, initialData }) {
  const [formData, setFormData] = useState({ ...defaultValues, ...initialData });
  const [errors, setErrors] = useState({});

  const categoryOptions = categories.map((c) => ({ value: c.id, label: c.name }));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.sku.trim()) newErrors.sku = 'SKU is required';
    if (!formData.categoryId) newErrors.categoryId = 'Category is required';
    if (formData.quantity === '' || parseInt(formData.quantity, 10) < 0) newErrors.quantity = 'Valid quantity is required';
    if (!formData.unit.trim()) newErrors.unit = 'Unit is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit({
        ...formData,
        quantity: parseInt(formData.quantity, 10) || 0,
        minimumStock: parseInt(formData.minimumStock, 10) || 0,
        unitCost: parseFloat(formData.unitCost) || 0,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Item name"
          required
          error={errors.name}
        />
        <Input
          label="SKU"
          name="sku"
          value={formData.sku}
          onChange={handleChange}
          placeholder="e.g. INV-001"
          required
          error={errors.sku}
        />
        <Select
          label="Category"
          name="categoryId"
          value={formData.categoryId}
          onChange={handleChange}
          options={categoryOptions}
          placeholder="Select category"
          required
          error={errors.categoryId}
        />
        <Input
          label="Quantity"
          name="quantity"
          type="number"
          min="0"
          value={formData.quantity}
          onChange={handleChange}
          placeholder="0"
          required
          error={errors.quantity}
        />
        <Input
          label="Unit"
          name="unit"
          value={formData.unit}
          onChange={handleChange}
          placeholder="e.g. pcs, kg, liters"
          required
          error={errors.unit}
        />
        <Input
          label="Minimum Stock"
          name="minimumStock"
          type="number"
          min="0"
          value={formData.minimumStock}
          onChange={handleChange}
          placeholder="0"
        />
        <Input
          label="Unit Cost"
          name="unitCost"
          type="number"
          min="0"
          step="0.01"
          value={formData.unitCost}
          onChange={handleChange}
          placeholder="0.00"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Item description"
          rows={3}
          className="w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 bg-white text-slate-900 placeholder-slate-400 border-slate-300 hover:border-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500 dark:border-slate-600 dark:hover:border-slate-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20"
        />
      </div>
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button variant="ghost" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {initialData ? 'Update Item' : 'Create Item'}
        </Button>
      </div>
    </form>
  );
}

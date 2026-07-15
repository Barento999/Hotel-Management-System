import { useState } from 'react';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';

const defaultValues = {
  fullName: '',
  email: '',
  phone: '',
  departmentId: '',
  employeeId: '',
  position: '',
  salary: '',
  hireDate: '',
};

export default function StaffForm({ departments = [], onSubmit, onCancel, loading = false, initialData }) {
  const [formData, setFormData] = useState({ ...defaultValues, ...initialData });
  const [errors, setErrors] = useState({});

  const departmentOptions = departments.map((d) => ({ value: d.id, label: d.name }));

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
    if (!formData.departmentId) newErrors.departmentId = 'Department is required';
    if (!formData.position.trim()) newErrors.position = 'Position is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit({
        ...formData,
        salary: formData.salary ? parseFloat(formData.salary) : 0,
      });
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
        <Select
          label="Department"
          name="departmentId"
          value={formData.departmentId}
          onChange={handleChange}
          options={departmentOptions}
          placeholder="Select department"
          required
          error={errors.departmentId}
        />
        <Input
          label="Employee ID"
          name="employeeId"
          value={formData.employeeId}
          onChange={handleChange}
          placeholder="e.g. EMP001"
        />
        <Input
          label="Position"
          name="position"
          value={formData.position}
          onChange={handleChange}
          placeholder="e.g. Front Desk Agent"
          required
          error={errors.position}
        />
        <Input
          label="Salary"
          name="salary"
          type="number"
          min="0"
          step="0.01"
          value={formData.salary}
          onChange={handleChange}
          placeholder="0.00"
        />
        <Input
          label="Hire Date"
          name="hireDate"
          type="date"
          value={formData.hireDate}
          onChange={handleChange}
        />
      </div>
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button variant="ghost" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {initialData ? 'Update Staff' : 'Create Staff'}
        </Button>
      </div>
    </form>
  );
}

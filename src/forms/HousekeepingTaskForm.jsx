import { useState } from 'react';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import { HOUSEKEEPING_TYPES, PRIORITY_LEVELS } from '../constants/index';

const defaultValues = {
  roomId: '',
  assignedTo: '',
  type: '',
  priority: '',
  notes: '',
  scheduledAt: '',
};

export default function HousekeepingTaskForm({ rooms = [], employees = [], onSubmit, onCancel, loading = false }) {
  const [formData, setFormData] = useState(defaultValues);
  const [errors, setErrors] = useState({});

  const roomOptions = rooms.map((r) => ({ value: r.id, label: `Room ${r.roomNumber}` }));
  const employeeOptions = employees.map((e) => ({ value: e.id, label: e.fullName || e.name }));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.roomId) newErrors.roomId = 'Room is required';
    if (!formData.assignedTo) newErrors.assignedTo = 'Employee is required';
    if (!formData.type) newErrors.type = 'Task type is required';
    if (!formData.priority) newErrors.priority = 'Priority is required';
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
        <Select
          label="Assigned To"
          name="assignedTo"
          value={formData.assignedTo}
          onChange={handleChange}
          options={employeeOptions}
          placeholder="Select employee"
          required
          error={errors.assignedTo}
        />
        <Select
          label="Task Type"
          name="type"
          value={formData.type}
          onChange={handleChange}
          options={HOUSEKEEPING_TYPES}
          placeholder="Select type"
          required
          error={errors.type}
        />
        <Select
          label="Priority"
          name="priority"
          value={formData.priority}
          onChange={handleChange}
          options={PRIORITY_LEVELS}
          placeholder="Select priority"
          required
          error={errors.priority}
        />
        <Input
          label="Scheduled At"
          name="scheduledAt"
          type="datetime-local"
          value={formData.scheduledAt}
          onChange={handleChange}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Notes</label>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          placeholder="Task notes"
          rows={3}
          className="w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 bg-white text-slate-900 placeholder-slate-400 border-slate-300 hover:border-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500 dark:border-slate-600 dark:hover:border-slate-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20"
        />
      </div>
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button variant="ghost" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          Create Task
        </Button>
      </div>
    </form>
  );
}

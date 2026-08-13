import { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, Wrench, Play, CheckCircle2, AlertTriangle, Clock, Trash2 } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import SearchInput from '../../components/ui/SearchInput';
import FilterDropdown from '../../components/ui/FilterDropdown';
import Pagination from '../../components/ui/Pagination';
import StatCard from '../../components/ui/StatCard';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatCurrency } from '../../utils/helpers';
import maintenanceService from '../../services/maintenanceService';
import employeeService from '../../services/employeeService';
import roomService from '../../services/roomService';

const PRIORITY_OPTIONS = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'URGENT', label: 'Urgent' },
];

const STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
];

const priorityVariant = { LOW: 'default', MEDIUM: 'info', HIGH: 'warning', URGENT: 'danger' };
const statusVariant = { PENDING: 'warning', IN_PROGRESS: 'info', COMPLETED: 'success' };

const emptyForm = {
  room_id: '',
  title: '',
  priority: 'MEDIUM',
  assigned_to: '',
  estimated_cost: '',
  description: '',
};

export default function Maintenance() {
  const toast = useToast();
  const { can } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage] = useState(10);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showComplete, setShowComplete] = useState(null);
  const [actualCost, setActualCost] = useState('');

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await maintenanceService.getAll();
      setTasks(Array.isArray(res.data) ? res.data : res.data?.tasks || []);
    } catch {
      toast.error('Failed to load maintenance tasks');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const fetchEmployees = useCallback(async () => {
    try {
      const res = await employeeService.getAll();
      setEmployees(Array.isArray(res.data) ? res.data : res.data?.employees || []);
    } catch { /* silent */ }
  }, []);

  const fetchRooms = useCallback(async () => {
    try {
      const res = await roomService.getAll({ limit: 200 });
      setRooms(Array.isArray(res.data) ? res.data : res.data?.rooms || []);
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    fetchTasks();
    fetchEmployees();
    fetchRooms();
  }, [fetchTasks, fetchEmployees, fetchRooms]);

  const staffOptions = useMemo(() =>
    employees.map((e) => ({ value: e.id, label: e.full_name || `${e.first_name} ${e.last_name}` })),
    [employees]
  );

  const roomOptions = useMemo(() =>
    rooms.map((r) => ({
      value: r.id,
      label: `${r.room_number}${r.room_type?.name ? ` - ${r.room_type.name}` : ''}`,
    })),
    [rooms]
  );

  const filteredTasks = useMemo(() => {
    let result = [...tasks];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((t) =>
        t.title?.toLowerCase().includes(q) ||
        t.room?.room_number?.toLowerCase().includes(q) ||
        t.assignee?.full_name?.toLowerCase().includes(q)
      );
    }
    if (filterStatus) result = result.filter((t) => t.status === filterStatus);
    if (filterPriority) result = result.filter((t) => t.priority === filterPriority);
    return result;
  }, [tasks, search, filterStatus, filterPriority]);

  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / perPage));
  const paginatedTasks = filteredTasks.slice((currentPage - 1) * perPage, currentPage * perPage);

  const stats = useMemo(() => ({
    pending: tasks.filter((t) => t.status === 'PENDING').length,
    in_progress: tasks.filter((t) => t.status === 'IN_PROGRESS').length,
    completed: tasks.filter((t) => t.status === 'COMPLETED').length,
    urgent: tasks.filter((t) => t.priority === 'URGENT' && t.status !== 'COMPLETED').length,
  }), [tasks]);

  const hasFilters = search || filterStatus || filterPriority;

  const openAdd = () => {
    setForm(emptyForm);
    setFormErrors({});
    setShowModal(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!form.room_id) errors.room_id = 'Select a room';
    if (!form.title.trim()) errors.title = 'Title is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSubmitting(true);
    try {
      await maintenanceService.create({
        roomId: form.room_id,
        title: form.title.trim(),
        priority: form.priority,
        assignedTo: form.assigned_to || null,
        estimatedCost: form.estimated_cost,
        description: form.description.trim(),
      });
      toast.success('Maintenance task created');
      setShowModal(false);
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStart = async (taskId) => {
    try {
      const task = tasks.find((t) => t.id === taskId);
      await maintenanceService.assign(taskId, task?.assigned_to || null);
      toast.success('Task started');
      fetchTasks();
    } catch {
      toast.error('Failed to start task');
    }
  };

  const handleComplete = async () => {
    if (!showComplete) return;
    setSubmitting(true);
    try {
      await maintenanceService.complete(showComplete.id, { actualCost });
      toast.success('Task completed');
      setShowComplete(null);
      setActualCost('');
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to complete task');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this maintenance task?')) return;
    try {
      await maintenanceService.delete(id);
      toast.success('Task deleted');
      fetchTasks();
    } catch {
      toast.error('Failed to delete task');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-cream-100">Maintenance</h1>
          <p className="text-navy-500 dark:text-navy-400 text-sm mt-1">Track room maintenance and repairs</p>
        </div>
        {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
          <Button leftIcon={Plus} onClick={openAdd}>New Task</Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Pending" value={stats.pending} icon={Clock} color="amber" />
        <StatCard title="In Progress" value={stats.in_progress} icon={Play} color="blue" />
        <StatCard title="Completed" value={stats.completed} icon={CheckCircle2} color="emerald" />
        <StatCard title="Urgent" value={stats.urgent} icon={AlertTriangle} color="red" />
      </div>

      <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setCurrentPage(1); }} placeholder="Search by title, room or staff..." className="flex-1 min-w-0" />
          <FilterDropdown label="Status" options={STATUS_OPTIONS} value={filterStatus} onChange={(v) => { setFilterStatus(v); setCurrentPage(1); }} placeholder="All Status" />
          <FilterDropdown label="Priority" options={PRIORITY_OPTIONS} value={filterPriority} onChange={(v) => { setFilterPriority(v); setCurrentPage(1); }} placeholder="All Priority" />
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setFilterStatus(''); setFilterPriority(''); }}>
              Clear
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton rows={5} columns={7} />
      ) : paginatedTasks.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No maintenance tasks"
          description={hasFilters ? 'Try adjusting your search or filters' : 'Create your first maintenance task'}
          actionLabel={!hasFilters && can('SUPER_ADMIN', 'HOTEL_MANAGER') ? 'New Task' : undefined}
          onAction={!hasFilters && can('SUPER_ADMIN', 'HOTEL_MANAGER') ? openAdd : undefined}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedTasks.map((task) => (
              <div key={task.id} className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 shadow-sm hover:shadow-md transition-all duration-200 p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-navy-900 dark:text-cream-100">{task.title}</h3>
                    <Badge variant={priorityVariant[task.priority] || 'default'} size="sm" dot>{task.priority}</Badge>
                  </div>
                  <div className="flex items-center gap-1">
                    <Badge variant={statusVariant[task.status] || 'default'} size="sm">{task.status?.replace(/_/g, ' ')}</Badge>
                    {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
                      <Button variant="ghost" size="sm" className="text-red-500" onClick={() => handleDelete(task.id)}><Trash2 size={14} /></Button>
                    )}
                  </div>
                </div>

                <p className="text-xs text-navy-500 dark:text-navy-400 mb-3">
                  Room {task.room?.room_number || 'N/A'}
                  {task.room?.room_type?.name ? ` - ${task.room.room_type.name}` : ''}
                </p>

                {task.description && (
                  <p className="text-sm text-navy-600 dark:text-navy-400 mb-3 line-clamp-2">{task.description}</p>
                )}

                <div className="space-y-2 text-sm mb-4">
                  <div className="flex items-center justify-between text-navy-600 dark:text-navy-400">
                    <span>Assigned to</span>
                    <span className="font-medium text-navy-900 dark:text-cream-100">{task.assignee?.full_name || 'Unassigned'}</span>
                  </div>
                  {task.estimated_cost != null && (
                    <div className="flex items-center justify-between text-navy-600 dark:text-navy-400">
                      <span>Estimated Cost</span>
                      <span className="font-medium text-navy-900 dark:text-cream-100">{formatCurrency(task.estimated_cost)}</span>
                    </div>
                  )}
                  {task.actual_cost != null && (
                    <div className="flex items-center justify-between text-navy-600 dark:text-navy-400">
                      <span>Actual Cost</span>
                      <span className="font-medium text-navy-900 dark:text-cream-100">{formatCurrency(task.actual_cost)}</span>
                    </div>
                  )}
                  {task.completed_at && (
                    <div className="flex items-center justify-between text-navy-600 dark:text-navy-400">
                      <span>Completed</span>
                      <span className="font-medium text-navy-900 dark:text-cream-100">{formatDate(task.completed_at)}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-cream-100 dark:border-navy-700">
                  {task.status === 'PENDING' && can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
                    <Button variant="outline" size="sm" leftIcon={Play} className="flex-1" onClick={() => handleStart(task.id)}>
                      Start
                    </Button>
                  )}
                  {task.status === 'IN_PROGRESS' && can('SUPER_ADMIN', 'HOTEL_MANAGER', 'HOUSEKEEPING') && (
                    <Button variant="success" size="sm" leftIcon={CheckCircle2} className="flex-1" onClick={() => { setShowComplete(task); setActualCost(task.actual_cost ?? ''); }}>
                      Complete
                    </Button>
                  )}
                  {task.status === 'COMPLETED' && (
                    <span className="flex-1 text-center text-sm font-medium text-emerald-600 dark:text-emerald-400">Done</span>
                  )}
                </div>
              </div>
            ))}
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <span className="text-sm text-navy-500 dark:text-navy-400">Page {currentPage} of {totalPages}</span>
              <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
            </div>
          )}
        </>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="New Maintenance Task"
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={handleSubmit} loading={submitting}>Create Task</Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select label="Room" options={roomOptions} value={form.room_id} onChange={(e) => setForm({ ...form, room_id: e.target.value })} placeholder="Select room" required error={formErrors.room_id} />
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Broken air conditioner" required error={formErrors.title} />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Priority" options={PRIORITY_OPTIONS} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} />
            <Input label="Estimated Cost" type="number" min="0" step="0.01" value={form.estimated_cost} onChange={(e) => setForm({ ...form, estimated_cost: e.target.value })} />
          </div>
          <Select label="Assign To" options={staffOptions} value={form.assigned_to} onChange={(e) => setForm({ ...form, assigned_to: e.target.value })} placeholder="Select staff member" />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-navy-700 dark:text-cream-300">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Describe the issue..." className="w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 bg-white text-navy-900 placeholder-navy-400 border-cream-300 hover:border-navy-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-navy-800 dark:text-cream-100 dark:placeholder-navy-500 dark:border-navy-600 dark:hover:border-navy-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20" />
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={!!showComplete}
        onClose={() => setShowComplete(null)}
        title="Complete Task"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowComplete(null)}>Cancel</Button>
            <Button variant="success" onClick={handleComplete} loading={submitting}>Complete</Button>
          </>
        }
      >
        {showComplete && (
          <div className="space-y-4">
            <p className="text-sm text-navy-600 dark:text-navy-400">
              Mark <span className="font-semibold">{showComplete.title}</span> for room {showComplete.room?.room_number || 'N/A'} as completed?
            </p>
            <Input label="Actual Cost" type="number" min="0" step="0.01" value={actualCost} onChange={(e) => setActualCost(e.target.value)} />
          </div>
        )}
      </Modal>
    </div>
  );
}

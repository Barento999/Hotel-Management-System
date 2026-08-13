import { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, SprayCan, Play, CheckCircle2, AlertTriangle, Clock, Loader2 } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import SearchInput from '../../components/ui/SearchInput';
import FilterDropdown from '../../components/ui/FilterDropdown';
import Pagination from '../../components/ui/Pagination';
import StatCard from '../../components/ui/StatCard';
import Tabs from '../../components/ui/Tabs';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../utils/helpers';
import housekeepingService from '../../services/housekeepingService';
import employeeService from '../../services/employeeService';
import roomService from '../../services/roomService';

const TASK_TYPES = [
  { value: 'CLEANING', label: 'Cleaning' },
  { value: 'INSPECTION', label: 'Inspection' },
  { value: 'LAUNDRY', label: 'Laundry' },
  { value: 'MAINTENANCE', label: 'Maintenance' },
];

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
const typeVariant = { CLEANING: 'info', INSPECTION: 'purple', LAUNDRY: 'default', MAINTENANCE: 'warning' };

const emptyForm = {
  room_id: '',
  task_type: 'CLEANING',
  priority: 'MEDIUM',
  assigned_to: '',
  scheduled_date: '',
  scheduled_time: '',
  notes: '',
};

export default function Housekeeping() {
  const toast = useToast();
  const { can } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterStaff, setFilterStaff] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage] = useState(10);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [stats, setStats] = useState({ pending: 0, in_progress: 0, completed_today: 0, urgent: 0 });

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await housekeepingService.getAll();
      setTasks(Array.isArray(res.data) ? res.data : res.data?.tasks || []);
    } catch {
      toast.error('Failed to load housekeeping tasks');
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

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab);
    setCurrentPage(1);
  }, []);

  const handleSearchChange = useCallback((val) => {
    setSearch(val);
    setCurrentPage(1);
  }, []);

  const handleStatusFilter = useCallback((val) => {
    setFilterStatus(val);
    setCurrentPage(1);
  }, []);

  const handlePriorityFilter = useCallback((val) => {
    setFilterPriority(val);
    setCurrentPage(1);
  }, []);

  const handleStaffFilter = useCallback((val) => {
    setFilterStaff(val);
    setCurrentPage(1);
  }, []);

  const filteredTasks = useMemo(() => {
    let result = [...tasks];
    if (activeTab !== 'all') {
      const tabMap = { cleaning: 'CLEANING', inspection: 'INSPECTION', laundry: 'LAUNDRY', maintenance: 'MAINTENANCE' };
      result = result.filter((t) => t.type === tabMap[activeTab]);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((t) =>
        t.room?.room_number?.toLowerCase().includes(q) ||
        t.assignee?.full_name?.toLowerCase().includes(q)
      );
    }
    if (filterStatus) result = result.filter((t) => t.status === filterStatus);
    if (filterPriority) result = result.filter((t) => t.priority === filterPriority);
    if (filterStaff) result = result.filter((t) => t.assignee?.id === filterStaff);
    return result;
  }, [tasks, activeTab, search, filterStatus, filterPriority, filterStaff]);

  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / perPage));
  const paginatedTasks = filteredTasks.slice((currentPage - 1) * perPage, currentPage * perPage);

  useEffect(() => {
    const computed = {
      pending: tasks.filter((t) => t.status === 'PENDING').length,
      in_progress: tasks.filter((t) => t.status === 'IN_PROGRESS').length,
      completed_today: tasks.filter((t) => t.status === 'COMPLETED').length,
      urgent: tasks.filter((t) => t.priority === 'URGENT' && t.status !== 'COMPLETED').length,
    };
    setStats(computed);
  }, [tasks]);

  const staffOptions = useMemo(() =>
    employees.map((e) => ({ value: e.user?.id || e.id, label: e.user?.full_name || e.full_name || `${e.first_name} ${e.last_name}` })),
    [employees]
  );

  const roomOptions = useMemo(() =>
    rooms.map((r) => ({
      value: r.id,
      label: `${r.room_number}${r.room_type?.name ? ` - ${r.room_type.name}` : ''}`,
    })),
    [rooms]
  );

  const tabList = useMemo(() => [
    { key: 'all', label: 'All', count: tasks.length },
    { key: 'cleaning', label: 'Cleaning', count: tasks.filter((t) => t.type === 'CLEANING').length },
    { key: 'inspection', label: 'Inspection', count: tasks.filter((t) => t.type === 'INSPECTION').length },
    { key: 'laundry', label: 'Laundry', count: tasks.filter((t) => t.type === 'LAUNDRY').length },
    { key: 'maintenance', label: 'Maintenance', count: tasks.filter((t) => t.type === 'MAINTENANCE').length },
  ], [tasks]);

  const openAdd = () => {
    setForm(emptyForm);
    setFormErrors({});
    setShowModal(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!form.room_id) errors.room_id = 'Select a room';
    if (!form.scheduled_date) errors.scheduled_date = 'Date is required';
    if (!form.scheduled_time) errors.scheduled_time = 'Time is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSubmitting(true);
    try {
      const scheduledAt = new Date(`${form.scheduled_date}T${form.scheduled_time}`);
      await housekeepingService.create({
        roomId: form.room_id,
        type: form.task_type,
        priority: form.priority,
        assignedTo: form.assigned_to || null,
        scheduledAt: scheduledAt.toISOString(),
        notes: form.notes.trim(),
      });
      toast.success('Task created successfully');
      setShowModal(false);
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      if (newStatus === 'IN_PROGRESS') {
        await housekeepingService.assign(taskId, { status: newStatus });
      } else {
        await housekeepingService.complete(taskId, { status: newStatus });
      }
      toast.success(`Task marked as ${newStatus === 'IN_PROGRESS' ? 'in progress' : 'completed'}`);
      fetchTasks();
    } catch {
      toast.error('Failed to update task status');
    }
  };

  const hasFilters = search || filterStatus || filterPriority || filterStaff;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-cream-100">Housekeeping</h1>
          <p className="text-navy-500 dark:text-navy-400 text-sm mt-1">Manage cleaning, inspection, and maintenance tasks</p>
        </div>
        {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
          <Button leftIcon={Plus} onClick={openAdd}>New Task</Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Pending Tasks" value={stats.pending} icon={Clock} color="amber" />
        <StatCard title="In Progress" value={stats.in_progress} icon={Loader2} color="blue" />
        <StatCard title="Completed Today" value={stats.completed_today} icon={CheckCircle2} color="emerald" />
        <StatCard title="Urgent" value={stats.urgent} icon={AlertTriangle} color="red" />
      </div>

      <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 shadow-sm">
        <div className="p-4">
          <Tabs tabs={tabList} activeTab={activeTab} onChange={handleTabChange} />
        </div>
        <div className="px-4 pb-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <SearchInput value={search} onChange={handleSearchChange} placeholder="Search by room or staff..." className="flex-1 min-w-0" />
            <FilterDropdown label="Status" options={STATUS_OPTIONS} value={filterStatus} onChange={handleStatusFilter} placeholder="All Status" />
            <FilterDropdown label="Priority" options={PRIORITY_OPTIONS} value={filterPriority} onChange={handlePriorityFilter} placeholder="All Priority" />
            <FilterDropdown label="Staff" options={staffOptions} value={filterStaff} onChange={handleStaffFilter} placeholder="All Staff" />
            {hasFilters && (
              <Button variant="ghost" size="sm" leftIcon={null} onClick={() => { setSearch(''); setFilterStatus(''); setFilterPriority(''); setFilterStaff(''); }}>
                Clear
              </Button>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton rows={5} columns={7} />
      ) : paginatedTasks.length === 0 ? (
        <EmptyState
          icon={SprayCan}
          title="No tasks found"
          description={hasFilters ? 'Try adjusting your search or filters' : 'Create your first housekeeping task'}
          actionLabel={!hasFilters && can('SUPER_ADMIN', 'HOTEL_MANAGER') ? 'New Task' : undefined}
          onAction={!hasFilters && can('SUPER_ADMIN', 'HOTEL_MANAGER') ? openAdd : undefined}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedTasks.map((task) => (
              <div key={task.id} className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 shadow-sm hover:shadow-md transition-all duration-200 p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-navy-900 dark:text-cream-100">Room {task.room?.room_number || 'N/A'}</h3>
                      <Badge variant={typeVariant[task.type] || 'default'} size="sm">
                        {task.type?.replace(/_/g, ' ')}
                      </Badge>
                    </div>
                    <p className="text-xs text-navy-500 dark:text-navy-400 mt-1">
                      {task.scheduled_at ? formatDateTime(task.scheduled_at) : ''}
                    </p>
                  </div>
                  <Badge variant={priorityVariant[task.priority] || 'default'} size="sm" dot>
                    {task.priority}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm mb-4">
                  <div className="flex items-center justify-between text-navy-600 dark:text-navy-400">
                    <span>Assigned to</span>
                    <span className="font-medium text-navy-900 dark:text-cream-100">{task.assignee?.full_name || 'Unassigned'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-navy-600 dark:text-navy-400">Status</span>
                    <Badge variant={statusVariant[task.status] || 'default'} size="sm" dot>
                      {task.status?.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                  {task.notes && (
                    <p className="text-xs text-navy-500 dark:text-navy-400 mt-2 line-clamp-2">{task.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-cream-100 dark:border-navy-700">
                  {task.status === 'PENDING' && can('SUPER_ADMIN', 'HOTEL_MANAGER', 'HOUSEKEEPING') && (
                    <Button variant="outline" size="sm" leftIcon={Play} className="flex-1" onClick={() => handleStatusChange(task.id, 'IN_PROGRESS')}>
                      Start
                    </Button>
                  )}
                  {task.status === 'IN_PROGRESS' && can('SUPER_ADMIN', 'HOTEL_MANAGER', 'HOUSEKEEPING') && (
                    <Button variant="success" size="sm" leftIcon={CheckCircle2} className="flex-1" onClick={() => handleStatusChange(task.id, 'COMPLETED')}>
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
        title="New Housekeeping Task"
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
          <div className="grid grid-cols-2 gap-4">
            <Select label="Task Type" options={TASK_TYPES} value={form.task_type} onChange={(e) => setForm({ ...form, task_type: e.target.value })} />
            <Select label="Priority" options={PRIORITY_OPTIONS} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} />
          </div>
          <Select label="Assign To" options={staffOptions} value={form.assigned_to} onChange={(e) => setForm({ ...form, assigned_to: e.target.value })} placeholder="Select staff member" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Scheduled Date" type="date" value={form.scheduled_date} onChange={(e) => setForm({ ...form, scheduled_date: e.target.value })} required error={formErrors.scheduled_date} />
            <Input label="Scheduled Time" type="time" value={form.scheduled_time} onChange={(e) => setForm({ ...form, scheduled_time: e.target.value })} required error={formErrors.scheduled_time} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-navy-700 dark:text-cream-300">Notes</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} placeholder="Additional notes..." className="w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 bg-white text-navy-900 placeholder-navy-400 border-cream-300 hover:border-navy-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-navy-800 dark:text-cream-100 dark:placeholder-navy-500 dark:border-navy-600 dark:hover:border-navy-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20" />
          </div>
        </form>
      </Modal>
    </div>
  );
}

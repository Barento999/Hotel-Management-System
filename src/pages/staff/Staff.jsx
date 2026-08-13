import { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, Edit2, Trash2, Users, Eye, Upload, Mail, Phone, Calendar, Briefcase, DollarSign, Building2 } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import DataTable from '../../components/ui/DataTable';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import SearchInput from '../../components/ui/SearchInput';
import FilterDropdown from '../../components/ui/FilterDropdown';
import Pagination from '../../components/ui/Pagination';
import Tabs from '../../components/ui/Tabs';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatCurrency } from '../../utils/helpers';
import employeeService from '../../services/employeeService';
import departmentService from '../../services/departmentService';
import { ROLES } from '../../constants';

const SHIFT_OPTIONS = [
  { value: 'MORNING', label: 'Morning' },
  { value: 'AFTERNOON', label: 'Afternoon' },
  { value: 'NIGHT', label: 'Night' },
];

const emptyForm = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  password: '',
  employee_id: '',
  department_id: '',
  position: '',
  salary: '',
  hire_date: '',
  shift: 'MORNING',
  role: 'STAFF',
};

const statusVariant = {
  ACTIVE: 'success',
  INACTIVE: 'danger',
  ON_LEAVE: 'warning',
};

export default function Staff() {
  const toast = useToast();
  const { can } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage] = useState(10);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showDetail, setShowDetail] = useState(null);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const res = await employeeService.getAll();
      setEmployees(Array.isArray(res.data) ? res.data : res.data?.employees || []);
    } catch {
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const fetchDepartments = useCallback(async () => {
    try {
      const res = await departmentService.getAll();
      setDepartments(Array.isArray(res.data) ? res.data : res.data?.departments || []);
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    fetchEmployees();
    fetchDepartments();
  }, [fetchEmployees, fetchDepartments]);

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab);
    setCurrentPage(1);
  }, []);

  const handleSearchChange = useCallback((val) => {
    setSearch(val);
    setCurrentPage(1);
  }, []);

  const handleDeptFilter = useCallback((val) => {
    setFilterDept(val);
    setCurrentPage(1);
  }, []);

  const handleRoleFilter = useCallback((val) => {
    setFilterRole(val);
    setCurrentPage(1);
  }, []);

  const deptOptions = useMemo(() =>
    departments.map((d) => ({ value: d.id, label: d.name })),
    [departments]
  );

  const roleOptions = useMemo(() =>
    ROLES.map((r) => ({ value: r.value, label: r.label })),
    []
  );

  const filteredEmployees = useMemo(() => {
    let result = [...employees];
    if (activeTab === 'active') result = result.filter((e) => e.status === 'ACTIVE');
    else if (activeTab === 'leave') result = result.filter((e) => e.status === 'ON_LEAVE');
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((e) =>
        e.full_name?.toLowerCase().includes(q) ||
        e.first_name?.toLowerCase().includes(q) ||
        e.last_name?.toLowerCase().includes(q) ||
        e.employee_id?.toLowerCase().includes(q) ||
        e.email?.toLowerCase().includes(q)
      );
    }
    if (filterDept) result = result.filter((e) => String(e.department_id) === String(filterDept));
    if (filterRole) result = result.filter((e) => e.role === filterRole);
    return result;
  }, [employees, activeTab, search, filterDept, filterRole]);

  const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / perPage));
  const paginatedEmployees = filteredEmployees.slice((currentPage - 1) * perPage, currentPage * perPage);

  const hasFilters = search || filterDept || filterRole;

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormErrors({});
    setShowModal(true);
  };

  const openEdit = (emp) => {
    setEditing(emp.id);
    setForm({
      first_name: emp.first_name || '',
      last_name: emp.last_name || '',
      email: emp.email || '',
      phone: emp.phone || '',
      password: '',
      employee_id: emp.employee_id || '',
      department_id: emp.department_id || '',
      position: emp.position || '',
      salary: emp.salary || '',
      hire_date: emp.hire_date ? emp.hire_date.split('T')[0] : '',
      shift: emp.shift || 'MORNING',
      role: emp.role || 'STAFF',
    });
    setFormErrors({});
    setShowModal(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!form.first_name.trim()) errors.first_name = 'First name is required';
    if (!form.last_name.trim()) errors.last_name = 'Last name is required';
    if (!form.email.trim()) errors.email = 'Email is required';
    if (!editing && !form.password) errors.password = 'Password is required';
    if (!form.employee_id.trim()) errors.employee_id = 'Employee ID is required';
    if (!form.position.trim()) errors.position = 'Position is required';
    if (!form.salary || parseFloat(form.salary) < 0) errors.salary = 'Valid salary is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSubmitting(true);
    const payload = {
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      full_name: `${form.first_name.trim()} ${form.last_name.trim()}`,
      email: form.email.trim(),
      phone: form.phone.trim(),
      employee_id: form.employee_id.trim(),
      department_id: form.department_id || null,
      position: form.position.trim(),
      salary: parseFloat(form.salary),
      hire_date: form.hire_date || null,
      shift: form.shift,
      role: form.role,
    };
    if (form.password) payload.password = form.password;
    try {
      if (editing) {
        await employeeService.update(editing, payload);
        toast.success('Employee updated successfully');
      } else {
        await employeeService.create(payload);
        toast.success('Employee created successfully');
      }
      setShowModal(false);
      fetchEmployees();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this employee?')) return;
    try {
      await employeeService.delete(id);
      toast.success('Employee deleted successfully');
      fetchEmployees();
    } catch {
      toast.error('Failed to delete employee');
    }
  };

  const tabList = useMemo(() => [
    { key: 'all', label: 'All', count: employees.length },
    { key: 'active', label: 'Active', count: employees.filter((e) => e.status === 'ACTIVE').length },
    { key: 'leave', label: 'On Leave', count: employees.filter((e) => e.status === 'ON_LEAVE').length },
  ], [employees]);

  const columns = [
    {
      key: 'employee',
      label: 'Employee',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.full_name || [row.first_name, row.last_name].filter(Boolean).join(' ') || 'Staff'} size="sm" />
          <div>
            <p className="font-medium text-navy-900 dark:text-cream-100">{row.full_name || [row.first_name, row.last_name].filter(Boolean).join(' ') || 'Staff'}</p>
            <p className="text-xs text-navy-500 dark:text-navy-400">{row.employee_id}</p>
          </div>
        </div>
      ),
    },
    { key: 'department_name', label: 'Department', sortable: true, render: (val) => <Badge variant="info" size="sm">{val || 'N/A'}</Badge> },
    { key: 'position', label: 'Position', sortable: true },
    { key: 'role', label: 'Role', sortable: true, render: (val) => <Badge variant="purple" size="sm">{ROLES.find((r) => r.value === val)?.label || val}</Badge> },
    { key: 'salary', label: 'Salary', sortable: true, render: (val) => <span className="font-medium">{formatCurrency(val)}</span> },
    { key: 'status', label: 'Status', sortable: true, render: (val) => <Badge variant={statusVariant[val] || 'default'} dot>{val?.replace(/_/g, ' ')}</Badge> },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => setShowDetail(row)}><Eye size={14} /></Button>
          {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
            <Button variant="ghost" size="sm" onClick={() => openEdit(row)}><Edit2 size={14} /></Button>
          )}
          {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
            <Button variant="ghost" size="sm" onClick={() => handleDelete(row.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"><Trash2 size={14} /></Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-cream-100">Staff</h1>
          <p className="text-navy-500 dark:text-navy-400 text-sm mt-1">Manage hotel employees and roles</p>
        </div>
        {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
          <Button leftIcon={Plus} onClick={openAdd}>Add Employee</Button>
        )}
      </div>

      <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 shadow-sm">
        <div className="p-4">
          <Tabs tabs={tabList} activeTab={activeTab} onChange={handleTabChange} />
        </div>
        <div className="px-4 pb-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <SearchInput value={search} onChange={handleSearchChange} placeholder="Search by name or ID..." className="flex-1 min-w-0" />
            <FilterDropdown label="Department" options={deptOptions} value={filterDept} onChange={handleDeptFilter} placeholder="All Depts" />
            <FilterDropdown label="Role" options={roleOptions} value={filterRole} onChange={handleRoleFilter} placeholder="All Roles" />
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setFilterDept(''); setFilterRole(''); }}>
                Clear
              </Button>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton rows={5} columns={7} />
      ) : paginatedEmployees.length === 0 ? (
        <EmptyState icon={Users} title="No employees found" description={hasFilters ? 'Try adjusting your search or filters' : 'Add your first employee'} actionLabel={!hasFilters && can('SUPER_ADMIN', 'HOTEL_MANAGER') ? 'Add Employee' : undefined} onAction={!hasFilters && can('SUPER_ADMIN', 'HOTEL_MANAGER') ? openAdd : undefined} />
      ) : (
        <>
          <DataTable columns={columns} data={paginatedEmployees} />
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
        title={editing ? 'Edit Employee' : 'Add Employee'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={handleSubmit} loading={submitting}>{editing ? 'Update Employee' : 'Create Employee'}</Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <h4 className="text-sm font-semibold text-navy-900 dark:text-cream-100 mb-3">Personal Information</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="First Name" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} required error={formErrors.first_name} />
              <Input label="Last Name" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} required error={formErrors.last_name} />
              <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} leftIcon={Mail} required error={formErrors.email} />
              <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} leftIcon={Phone} />
              {!editing && <Input label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required error={formErrors.password} />}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-navy-900 dark:text-cream-100 mb-3">Employment Details</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Employee ID" value={form.employee_id} onChange={(e) => setForm({ ...form, employee_id: e.target.value })} leftIcon={Briefcase} required error={formErrors.employee_id} />
              <Select label="Department" options={deptOptions} value={form.department_id} onChange={(e) => setForm({ ...form, department_id: e.target.value })} placeholder="Select department" />
              <Input label="Position" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} required error={formErrors.position} />
              <Input label="Salary" type="number" min="0" step="0.01" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} leftIcon={DollarSign} required error={formErrors.salary} />
              <Input label="Hire Date" type="date" value={form.hire_date} onChange={(e) => setForm({ ...form, hire_date: e.target.value })} leftIcon={Calendar} />
              <Select label="Shift" options={SHIFT_OPTIONS} value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value })} />
              <Select label="Role" options={roleOptions} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
            </div>
          </div>
          {!editing && (
            <div className="flex items-center gap-4 p-3 rounded-lg border border-cream-200 dark:border-navy-700 bg-cream-50 dark:bg-navy-800/50">
              <Upload size={20} className="text-navy-400" />
              <div className="flex-1">
                <p className="text-sm font-medium text-navy-700 dark:text-cream-300">Profile Photo</p>
                <p className="text-xs text-navy-500 dark:text-navy-400">Upload a profile photo (optional)</p>
              </div>
              <Button variant="ghost" size="sm">Browse</Button>
            </div>
          )}
        </form>
      </Modal>

      <Modal isOpen={!!showDetail} onClose={() => setShowDetail(null)} title="Employee Details" size="md">
        {showDetail && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar name={showDetail.full_name || [showDetail.first_name, showDetail.last_name].filter(Boolean).join(' ') || 'Staff'} size="xl" />
              <div>
                <h3 className="text-lg font-bold text-navy-900 dark:text-cream-100">{showDetail.full_name || [showDetail.first_name, showDetail.last_name].filter(Boolean).join(' ') || 'Staff'}</h3>
                <p className="text-sm text-navy-500 dark:text-navy-400">{showDetail.employee_id}</p>
                <Badge variant={statusVariant[showDetail.status] || 'default'} dot size="sm" className="mt-1">{showDetail.status?.replace(/_/g, ' ')}</Badge>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-navy-600 dark:text-navy-400"><Mail size={14} /><span>{showDetail.email}</span></div>
                <div className="flex items-center gap-2 text-navy-600 dark:text-navy-400"><Phone size={14} /><span>{showDetail.phone || 'N/A'}</span></div>
                <div className="flex items-center gap-2 text-navy-600 dark:text-navy-400"><Briefcase size={14} /><span>{showDetail.position || 'N/A'}</span></div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-navy-600 dark:text-navy-400"><Building2 size={14} /><span>{showDetail.department_name || 'N/A'}</span></div>
                <div className="flex items-center gap-2 text-navy-600 dark:text-navy-400"><DollarSign size={14} /><span>{formatCurrency(showDetail.salary)}</span></div>
                <div className="flex items-center gap-2 text-navy-600 dark:text-navy-400"><Calendar size={14} /><span>Hired {formatDate(showDetail.hire_date)}</span></div>
              </div>
            </div>
            <div className="pt-3 border-t border-cream-200 dark:border-navy-700">
              <h4 className="text-sm font-semibold text-navy-900 dark:text-cream-100 mb-2">Role & Shift</h4>
              <div className="flex gap-2">
                <Badge variant="purple">{ROLES.find((r) => r.value === showDetail.role)?.label || showDetail.role}</Badge>
                <Badge variant="info">{showDetail.shift}</Badge>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

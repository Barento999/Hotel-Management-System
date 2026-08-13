import { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, Edit2, Trash2, Building2, Users, UserCog } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import SearchInput from '../../components/ui/SearchInput';
import EmptyState from '../../components/ui/EmptyState';
import Card from '../../components/ui/Card';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import departmentService from '../../services/departmentService';
import employeeService from '../../services/employeeService';

const emptyForm = { name: '', description: '', head_id: '' };

export default function Departments() {
  const toast = useToast();
  const { can } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const fetchDepartments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await departmentService.getAll();
      setDepartments(Array.isArray(res.data) ? res.data : res.data?.departments || []);
    } catch {
      toast.error('Failed to load departments');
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

  useEffect(() => {
    fetchDepartments();
    fetchEmployees();
  }, [fetchDepartments, fetchEmployees]);

  const filteredDepartments = useMemo(() => {
    if (!search) return departments;
    const q = search.toLowerCase();
    return departments.filter(
      (d) => d.name?.toLowerCase().includes(q) || d.description?.toLowerCase().includes(q) || d.head_name?.toLowerCase().includes(q)
    );
  }, [departments, search]);

  const headOptions = useMemo(() =>
    employees.map((e) => ({ value: e.id, label: e.full_name || `${e.first_name} ${e.last_name}` })),
    [employees]
  );

  const openAdd = () => { setEditing(null); setForm(emptyForm); setFormErrors({}); setShowModal(true); };

  const openEdit = (dept) => {
    setEditing(dept.id);
    setForm({ name: dept.name || '', description: dept.description || '', head_id: dept.head_id || '' });
    setFormErrors({});
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setFormErrors({ name: 'Department name is required' }); return; }
    setSubmitting(true);
    const headEmployee = employees.find((em) => em.id === form.head_id);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      head_id: form.head_id || null,
      head_name: headEmployee ? (headEmployee.full_name || `${headEmployee.first_name} ${headEmployee.last_name}`) : null,
    };
    try {
      if (editing) {
        await departmentService.update(editing, payload);
        toast.success('Department updated successfully');
      } else {
        await departmentService.create(payload);
        toast.success('Department created successfully');
      }
      setShowModal(false);
      fetchDepartments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this department?')) return;
    try {
      await departmentService.delete(id);
      toast.success('Department deleted successfully');
      fetchDepartments();
    } catch {
      toast.error('Failed to delete department');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-cream-100">Departments</h1>
          <p className="text-navy-500 dark:text-navy-400 text-sm mt-1">Manage hotel departments and their heads</p>
        </div>
        {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
          <Button leftIcon={Plus} onClick={openAdd}>Add Department</Button>
        )}
      </div>

      <div className="max-w-md">
        <SearchInput value={search} onChange={setSearch} placeholder="Search departments..." />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 p-6 animate-pulse space-y-4">
              <div className="h-5 bg-cream-200 dark:bg-navy-700 rounded w-1/2" />
              <div className="h-4 bg-cream-200 dark:bg-navy-700 rounded w-full" />
              <div className="h-4 bg-cream-200 dark:bg-navy-700 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : filteredDepartments.length === 0 ? (
        <EmptyState icon={Building2} title="No departments found" description={search ? 'Try adjusting your search' : 'Add your first department'} actionLabel={!search && can('SUPER_ADMIN', 'HOTEL_MANAGER') ? 'Add Department' : undefined} onAction={!search && can('SUPER_ADMIN', 'HOTEL_MANAGER') ? openAdd : undefined} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDepartments.map((dept) => (
            <Card key={dept.id} hoverable className="flex flex-col">
              <div className="px-6 py-5 flex-1">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                    <Building2 size={20} className="text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex items-center gap-1">
                    {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
                      <Button variant="ghost" size="sm" onClick={() => openEdit(dept)}><Edit2 size={14} /></Button>
                    )}
                    {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(dept.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"><Trash2 size={14} /></Button>
                    )}
                  </div>
                </div>
                <h3 className="font-bold text-lg text-navy-900 dark:text-cream-100 mb-1">{dept.name}</h3>
                <p className="text-sm text-navy-500 dark:text-navy-400 mb-4 line-clamp-2">{dept.description || 'No description'}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-navy-600 dark:text-navy-400">
                    <UserCog size={14} /><span>{dept.head_name || 'No head assigned'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users size={14} className="text-navy-400" />
                    <span className="text-sm font-medium text-navy-700 dark:text-cream-300">{dept.employee_count ?? 0}</span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? 'Edit Department' : 'Add Department'}
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={handleSubmit} loading={submitting}>{editing ? 'Update Department' : 'Create Department'}</Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Department Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Front Office" required error={formErrors.name} />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-navy-700 dark:text-cream-300">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Department description..." className="w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 bg-white text-navy-900 placeholder-navy-400 border-cream-300 hover:border-navy-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-navy-800 dark:text-cream-100 dark:placeholder-navy-500 dark:border-navy-600 dark:hover:border-navy-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20" />
          </div>
          <Select label="Department Head" options={headOptions} value={form.head_id} onChange={(e) => setForm({ ...form, head_id: e.target.value })} placeholder="Select employee" />
        </form>
      </Modal>
    </div>
  );
}

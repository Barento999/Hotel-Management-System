import { useState, useEffect, useMemo, useCallback } from 'react';
import { CircleDollarSign, Wallet, Download, Clock, CalendarPlus, PenLine, CheckCircle2 } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import DataTable from '../../components/ui/DataTable';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import FilterDropdown from '../../components/ui/FilterDropdown';
import Pagination from '../../components/ui/Pagination';
import StatCard from '../../components/ui/StatCard';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, downloadFile } from '../../utils/helpers';
import payrollService from '../../services/payrollService';
import employeeService from '../../services/employeeService';

const PAYROLL_STATUSES = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'PROCESSED', label: 'Processed' },
  { value: 'PAID', label: 'Paid' },
];

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const statusVariant = {
  PENDING: 'warning',
  PROCESSED: 'info',
  PAID: 'success',
};

const emptyProcessForm = {
  employee_id: '',
  month: String(new Date().getMonth() + 1),
  year: String(new Date().getFullYear()),
  bonus: '',
  deduction: '',
  tax: '',
};

export default function Payroll() {
  const toast = useToast();
  const { can } = useAuth();
  const [payrolls, setPayrolls] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage] = useState(10);
  const [showProcess, setShowProcess] = useState(false);
  const [processForm, setProcessForm] = useState(emptyProcessForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showEdit, setShowEdit] = useState(null);
  const [editForm, setEditForm] = useState({ status: 'PROCESSED', bonus: '', deduction: '', tax: '' });

  const fetchPayrolls = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterMonth) params.month = filterMonth;
      if (filterYear) params.year = filterYear;
      const res = await payrollService.getAll(params);
      setPayrolls(Array.isArray(res.data) ? res.data : res.data?.payrolls || []);
    } catch {
      toast.error('Failed to load payroll records');
    } finally {
      setLoading(false);
    }
  }, [filterMonth, filterYear, toast]);

  const fetchEmployees = useCallback(async () => {
    try {
      const res = await employeeService.getAll();
      setEmployees(Array.isArray(res.data) ? res.data : res.data?.employees || []);
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    fetchPayrolls();
    fetchEmployees();
  }, [fetchPayrolls, fetchEmployees]);

  const employeeOptions = useMemo(() =>
    employees.map((e) => ({ value: e.id, label: e.full_name || `${e.first_name} ${e.last_name}` || e.employee_id })),
    [employees]
  );

  const monthOptions = useMemo(() =>
    MONTH_NAMES.map((name, i) => ({ value: String(i + 1), label: name })),
    []
  );

  const yearOptions = useMemo(() => {
    const year = new Date().getFullYear();
    return [year - 1, year, year + 1].map((y) => ({ value: String(y), label: String(y) }));
  }, []);

  const filteredPayrolls = useMemo(() => {
    let result = [...payrolls];
    if (filterStatus) result = result.filter((p) => p.status === filterStatus);
    return result;
  }, [payrolls, filterStatus]);

  const totalPages = Math.max(1, Math.ceil(filteredPayrolls.length / perPage));
  const paginatedPayrolls = filteredPayrolls.slice((currentPage - 1) * perPage, currentPage * perPage);

  const stats = useMemo(() => ({
    total: payrolls.reduce((sum, p) => sum + (p.net_salary || 0), 0),
    pending: payrolls.filter((p) => p.status === 'PENDING').length,
    processed: payrolls.filter((p) => p.status === 'PROCESSED').length,
    paid: payrolls.filter((p) => p.status === 'PAID').length,
  }), [payrolls]);

  const openProcess = () => {
    setProcessForm(emptyProcessForm);
    setFormErrors({});
    setShowProcess(true);
  };

  const validateProcessForm = () => {
    const errors = {};
    if (!processForm.employee_id) errors.employee_id = 'Select an employee';
    if (!processForm.month) errors.month = 'Month is required';
    if (!processForm.year) errors.year = 'Year is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleProcess = async (e) => {
    e.preventDefault();
    if (!validateProcessForm()) return;
    setSubmitting(true);
    try {
      await payrollService.process({
        employeeId: processForm.employee_id,
        month: parseInt(processForm.month, 10),
        year: parseInt(processForm.year, 10),
        bonus: parseFloat(processForm.bonus || 0),
        deduction: parseFloat(processForm.deduction || 0),
        tax: parseFloat(processForm.tax || 0),
      });
      toast.success('Payroll processed successfully');
      setShowProcess(false);
      fetchPayrolls();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to process payroll');
    } finally {
      setSubmitting(false);
    }
  };

  const openEdit = (record) => {
    setShowEdit(record);
    setEditForm({
      status: record.status || 'PROCESSED',
      bonus: record.bonus || '',
      deduction: record.deduction || '',
      tax: record.tax || '',
    });
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    if (!showEdit) return;
    setSubmitting(true);
    try {
      await payrollService.update(showEdit.id, {
        status: editForm.status,
        bonus: parseFloat(editForm.bonus || 0),
        deduction: parseFloat(editForm.deduction || 0),
        tax: parseFloat(editForm.tax || 0),
      });
      toast.success('Payroll updated successfully');
      setShowEdit(null);
      fetchPayrolls();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update payroll');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadPayslip = async (id) => {
    try {
      const res = await payrollService.downloadPayslip(id);
      downloadFile(res.data, `payslip-${id}.pdf`, 'application/pdf');
    } catch {
      toast.error('Failed to download payslip');
    }
  };

  const columns = [
    {
      key: 'employee',
      label: 'Employee',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.employee?.user?.full_name || 'Staff'} size="sm" />
          <div>
            <p className="font-medium text-navy-900 dark:text-cream-100">{row.employee?.user?.full_name || 'Staff'}</p>
            <p className="text-xs text-navy-500 dark:text-navy-400">{row.employee?.department?.name || 'No Department'}</p>
          </div>
        </div>
      ),
    },
    { key: 'period', label: 'Period', sortable: true, render: (_, row) => `${MONTH_NAMES[(row.month || 1) - 1]} ${row.year}` },
    { key: 'base_salary', label: 'Base Salary', sortable: true, render: (val) => formatCurrency(val) },
    { key: 'bonus', label: 'Bonus', render: (val) => formatCurrency(val) },
    { key: 'deduction', label: 'Deductions', render: (val) => `-${formatCurrency(val)}` },
    { key: 'tax', label: 'Tax', render: (val) => `-${formatCurrency(val)}` },
    { key: 'net_salary', label: 'Net Salary', sortable: true, render: (val) => <span className="font-semibold">{formatCurrency(val)}</span> },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (val) => <Badge variant={statusVariant[val] || 'default'} dot size="sm">{val}</Badge>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex items-center gap-1">
          {can('SUPER_ADMIN', 'ACCOUNTANT') && (
            <Button variant="ghost" size="sm" title="Edit" onClick={() => openEdit(row)}><PenLine size={14} /></Button>
          )}
          <Button variant="ghost" size="sm" title="Download payslip" onClick={() => handleDownloadPayslip(row.id)}><Download size={14} /></Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-cream-100">Payroll</h1>
          <p className="text-navy-500 dark:text-navy-400 text-sm mt-1">Process monthly payroll and manage salaries</p>
        </div>
        {can('SUPER_ADMIN', 'ACCOUNTANT') && (
          <Button leftIcon={CalendarPlus} onClick={openProcess}>Process Payroll</Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Net Payroll" value={stats.total} icon={CircleDollarSign} color="gold" detail={`${payrolls.length} records`} />
        <StatCard title="Pending" value={stats.pending} icon={Clock} color="amber" />
        <StatCard title="Processed" value={stats.processed} icon={CheckCircle2} color="blue" />
        <StatCard title="Paid" value={stats.paid} icon={Wallet} color="emerald" />
      </div>

      <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <FilterDropdown label="Status" options={PAYROLL_STATUSES} value={filterStatus} onChange={(v) => { setFilterStatus(v); setCurrentPage(1); }} placeholder="All Status" />
          <FilterDropdown label="Month" options={monthOptions} value={filterMonth} onChange={(v) => { setFilterMonth(v); setCurrentPage(1); }} placeholder="All Months" />
          <FilterDropdown label="Year" options={yearOptions} value={filterYear} onChange={(v) => { setFilterYear(v); setCurrentPage(1); }} placeholder="All Years" />
          {(filterStatus || filterMonth || filterYear) && (
            <Button variant="ghost" size="sm" onClick={() => { setFilterStatus(''); setFilterMonth(''); setFilterYear(''); }}>
              Clear
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton rows={5} columns={9} />
      ) : paginatedPayrolls.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No payroll records"
          description="Process payroll for your staff to get started"
          actionLabel={can('SUPER_ADMIN', 'ACCOUNTANT') ? 'Process Payroll' : undefined}
          onAction={can('SUPER_ADMIN', 'ACCOUNTANT') ? openProcess : undefined}
        />
      ) : (
        <>
          <DataTable columns={columns} data={paginatedPayrolls} />
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <span className="text-sm text-navy-500 dark:text-navy-400">Page {currentPage} of {totalPages}</span>
              <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
            </div>
          )}
        </>
      )}

      <Modal
        isOpen={showProcess}
        onClose={() => setShowProcess(false)}
        title="Process Payroll"
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowProcess(false)}>Cancel</Button>
            <Button onClick={handleProcess} loading={submitting}>Process</Button>
          </>
        }
      >
        <form onSubmit={handleProcess} className="space-y-4">
          <Select label="Employee" options={employeeOptions} value={processForm.employee_id} onChange={(e) => setProcessForm({ ...processForm, employee_id: e.target.value })} placeholder="Select employee" required error={formErrors.employee_id} />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Month" options={monthOptions} value={processForm.month} onChange={(e) => setProcessForm({ ...processForm, month: e.target.value })} required error={formErrors.month} />
            <Select label="Year" options={yearOptions} value={processForm.year} onChange={(e) => setProcessForm({ ...processForm, year: e.target.value })} required error={formErrors.year} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Input label="Bonus" type="number" min="0" step="0.01" value={processForm.bonus} onChange={(e) => setProcessForm({ ...processForm, bonus: e.target.value })} />
            <Input label="Deduction" type="number" min="0" step="0.01" value={processForm.deduction} onChange={(e) => setProcessForm({ ...processForm, deduction: e.target.value })} />
            <Input label="Tax" type="number" min="0" step="0.01" value={processForm.tax} onChange={(e) => setProcessForm({ ...processForm, tax: e.target.value })} />
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={!!showEdit}
        onClose={() => setShowEdit(null)}
        title="Update Payroll"
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowEdit(null)}>Cancel</Button>
            <Button onClick={handleEdit} loading={submitting}>Update</Button>
          </>
        }
      >
        <form onSubmit={handleEdit} className="space-y-4">
          {showEdit && (
            <div className="flex items-center gap-3 p-3 rounded-lg border border-cream-200 dark:border-navy-700 bg-cream-50 dark:bg-navy-800/50">
              <Avatar name={showEdit.employee?.user?.full_name || 'Staff'} size="md" />
              <div>
                <p className="font-medium text-navy-900 dark:text-cream-100">{showEdit.employee?.user?.full_name || 'Staff'}</p>
                <p className="text-xs text-navy-500 dark:text-navy-400">{MONTH_NAMES[(showEdit.month || 1) - 1]} {showEdit.year}</p>
              </div>
            </div>
          )}
          <Select label="Status" options={PAYROLL_STATUSES} value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })} />
          <div className="grid grid-cols-3 gap-4">
            <Input label="Bonus" type="number" min="0" step="0.01" value={editForm.bonus} onChange={(e) => setEditForm({ ...editForm, bonus: e.target.value })} />
            <Input label="Deduction" type="number" min="0" step="0.01" value={editForm.deduction} onChange={(e) => setEditForm({ ...editForm, deduction: e.target.value })} />
            <Input label="Tax" type="number" min="0" step="0.01" value={editForm.tax} onChange={(e) => setEditForm({ ...editForm, tax: e.target.value })} />
          </div>
        </form>
      </Modal>
    </div>
  );
}

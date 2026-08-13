import { useState, useEffect, useMemo, useCallback } from 'react';
import { CalendarCheck, Clock, UserX, Plane, CheckCircle2, PenLine } from 'lucide-react';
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
import StatCard from '../../components/ui/StatCard';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatDateTime } from '../../utils/helpers';
import { ATTENDANCE_STATUSES } from '../../constants';
import attendanceService from '../../services/attendanceService';

const statusVariant = {
  PRESENT: 'success',
  ABSENT: 'danger',
  LATE: 'warning',
  HALF_DAY: 'warning',
  ON_LEAVE: 'purple',
};

export default function Attendance() {
  const toast = useToast();
  const { can } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage] = useState(10);
  const [showEdit, setShowEdit] = useState(null);
  const [form, setForm] = useState({ status: 'PRESENT', notes: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterDate) params.date = filterDate;
      const res = await attendanceService.getAll(params);
      setRecords(Array.isArray(res.data) ? res.data : res.data?.attendances || []);
    } catch {
      toast.error('Failed to load attendance records');
    } finally {
      setLoading(false);
    }
  }, [filterDate, toast]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const handleSearchChange = useCallback((val) => {
    setSearch(val);
    setCurrentPage(1);
  }, []);

  const handleStatusFilter = useCallback((val) => {
    setFilterStatus(val);
    setCurrentPage(1);
  }, []);

  const filteredRecords = useMemo(() => {
    let result = [...records];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((r) =>
        r.employee?.user?.full_name?.toLowerCase().includes(q) ||
        r.employee?.department?.name?.toLowerCase().includes(q)
      );
    }
    if (filterStatus) result = result.filter((r) => r.status === filterStatus);
    return result;
  }, [records, search, filterStatus]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / perPage));
  const paginatedRecords = filteredRecords.slice((currentPage - 1) * perPage, currentPage * perPage);

  const stats = useMemo(() => ({
    present: records.filter((r) => r.status === 'PRESENT').length,
    late: records.filter((r) => r.status === 'LATE').length,
    absent: records.filter((r) => r.status === 'ABSENT').length,
    on_leave: records.filter((r) => r.status === 'ON_LEAVE').length,
  }), [records]);

  const hasFilters = search || filterStatus || filterDate;

  const openEdit = (record) => {
    setShowEdit(record);
    setForm({ status: record.status || 'PRESENT', notes: record.notes || '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!showEdit) return;
    setSubmitting(true);
    try {
      await attendanceService.update(showEdit.id, {
        status: form.status,
        notes: form.notes,
      });
      toast.success('Attendance record updated');
      setShowEdit(null);
      fetchRecords();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update record');
    } finally {
      setSubmitting(false);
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
    { key: 'date', label: 'Date', sortable: true, render: (val) => formatDate(val) },
    { key: 'check_in', label: 'Check In', render: (val) => (val ? formatDateTime(val) : '-') },
    { key: 'check_out', label: 'Check Out', render: (val) => (val ? formatDateTime(val) : '-') },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (val) => <Badge variant={statusVariant[val] || 'default'} dot size="sm">{val?.replace(/_/g, ' ')}</Badge>,
    },
    { key: 'notes', label: 'Notes', render: (val) => val || '-' },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
          <Button variant="ghost" size="sm" onClick={() => openEdit(row)}><PenLine size={14} /></Button>
        )
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-cream-100">Attendance</h1>
        <p className="text-navy-500 dark:text-navy-400 text-sm mt-1">Track staff attendance and punctuality</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Present" value={stats.present} icon={CheckCircle2} color="emerald" />
        <StatCard title="Late" value={stats.late} icon={Clock} color="amber" />
        <StatCard title="Absent" value={stats.absent} icon={UserX} color="red" />
        <StatCard title="On Leave" value={stats.on_leave} icon={Plane} color="purple" />
      </div>

      <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <SearchInput value={search} onChange={handleSearchChange} placeholder="Search by name or department..." className="flex-1 min-w-0" />
          <FilterDropdown label="Status" options={ATTENDANCE_STATUSES.map((s) => ({ value: s.value, label: s.label }))} value={filterStatus} onChange={handleStatusFilter} placeholder="All Status" />
          <Input label="" type="date" value={filterDate} onChange={(e) => { setFilterDate(e.target.value); setCurrentPage(1); }} className="w-auto" />
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setFilterStatus(''); setFilterDate(''); }}>
              Clear
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton rows={5} columns={7} />
      ) : paginatedRecords.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No attendance records"
          description={hasFilters ? 'Try adjusting your search or filters' : 'Attendance records will appear here once staff check in'}
        />
      ) : (
        <>
          <DataTable columns={columns} data={paginatedRecords} />
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <span className="text-sm text-navy-500 dark:text-navy-400">Page {currentPage} of {totalPages}</span>
              <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
            </div>
          )}
        </>
      )}

      <Modal
        isOpen={!!showEdit}
        onClose={() => setShowEdit(null)}
        title="Update Attendance"
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowEdit(null)}>Cancel</Button>
            <Button onClick={handleSubmit} loading={submitting}>Update Record</Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {showEdit && (
            <div className="flex items-center gap-3 p-3 rounded-lg border border-cream-200 dark:border-navy-700 bg-cream-50 dark:bg-navy-800/50">
              <Avatar name={showEdit.employee?.user?.full_name || 'Staff'} size="md" />
              <div>
                <p className="font-medium text-navy-900 dark:text-cream-100">{showEdit.employee?.user?.full_name || 'Staff'}</p>
                <p className="text-xs text-navy-500 dark:text-navy-400">{formatDate(showEdit.date)}</p>
              </div>
            </div>
          )}
          <Select
            label="Status"
            options={ATTENDANCE_STATUSES.map((s) => ({ value: s.value, label: s.label }))}
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-navy-700 dark:text-cream-300">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={3}
              placeholder="Additional notes..."
              className="w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 bg-white text-navy-900 placeholder-navy-400 border-cream-300 hover:border-navy-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-navy-800 dark:text-cream-100 dark:placeholder-navy-500 dark:border-navy-600 dark:hover:border-navy-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}

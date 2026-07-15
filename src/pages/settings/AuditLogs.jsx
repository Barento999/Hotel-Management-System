import { useState, useEffect, useMemo, Fragment } from 'react';
import { Shield, ChevronDown, ChevronRight } from 'lucide-react';
import auditLogService from '../../services/auditLogService';
import Card from '../../components/ui/Card';
import Pagination from '../../components/ui/Pagination';
import SearchInput from '../../components/ui/SearchInput';
import DatePicker from '../../components/ui/DatePicker';
import FilterDropdown from '../../components/ui/FilterDropdown';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import { useToast } from '../../components/ui/Toast';
import { formatDateTime } from '../../utils/helpers';
import { usePagination } from '../../hooks/usePagination';

const ACTION_VARIANTS = {
  CREATE: 'success',
  create: 'success',
  Create: 'success',
  UPDATE: 'info',
  update: 'info',
  Update: 'info',
  DELETE: 'danger',
  delete: 'danger',
  Delete: 'danger',
  LOGIN: 'purple',
  login: 'purple',
  Login: 'purple',
  LOGOUT: 'default',
  logout: 'default',
  Logout: 'default',
};

const ACTION_OPTIONS = [
  { value: '', label: 'All Actions' },
  { value: 'CREATE', label: 'Create' },
  { value: 'UPDATE', label: 'Update' },
  { value: 'DELETE', label: 'Delete' },
  { value: 'LOGIN', label: 'Login' },
  { value: 'LOGOUT', label: 'Logout' },
];

export default function AuditLogs() {
  const { error: showError } = useToast();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [userFilter, setUserFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [expandedRow, setExpandedRow] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (actionFilter) params.action = actionFilter;
      if (userFilter) params.user = userFilter;
      if (dateFrom) params.date_from = dateFrom;
      if (dateTo) params.date_to = dateTo;
      const res = await auditLogService.getAll(params);
      setLogs(res.data?.logs || res.data || []);
    } catch {
      showError('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, actionFilter, userFilter, dateFrom, dateTo]);

  const filteredLogs = useMemo(() => {
    let list = [...logs];
    if (userFilter) {
      list = list.filter(
        (l) =>
          (l.user?.full_name || l.user_name || '').toLowerCase().includes(userFilter.toLowerCase())
      );
    }
    return list;
  }, [logs, userFilter]);

  const uniqueUsers = useMemo(() => {
    const set = new Set();
    logs.forEach((l) => {
      const name = l.user?.full_name || l.user_name || 'System';
      set.add(name);
    });
    return Array.from(set).map((u) => ({ value: u, label: u }));
  }, [logs]);

  const {
    page,
    totalPages,
    goToPage,
    offset,
    limit,
  } = usePagination({ totalItems: filteredLogs.length, limit: 15 });

  const pagedLogs = filteredLogs.slice(offset, offset + limit);

  const toggleExpand = (id) => {
    setExpandedRow(expandedRow === id ? null : id);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Audit Logs</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">System audit trail and activity logs</p>
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search logs..."
            className="w-64"
          />
          <FilterDropdown
            label="Action"
            options={ACTION_OPTIONS}
            value={actionFilter}
            onChange={setActionFilter}
          />
          <div className="flex items-end gap-2">
            <DatePicker value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-40" />
            <DatePicker value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-40" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">User:</label>
            <select
              value={userFilter}
              onChange={(e) => setUserFilter(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 hover:border-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-600 dark:hover:border-slate-500 dark:focus:border-blue-400 appearance-none pr-8 transition-all duration-200"
            >
              <option value="">All Users</option>
              {uniqueUsers.map((u) => (
                <option key={u.value} value={u.value}>{u.label}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-12 bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : pagedLogs.length === 0 ? (
          <EmptyState icon={Shield} title="No audit logs found" description="Activity logs will appear here" />
        ) : (
          <>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase w-8"></th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Timestamp</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">User</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Action</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Entity</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Details</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">IP Address</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {pagedLogs.map((log) => (
                    <Fragment key={log.id}>
                      <tr
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                        onClick={() => log.old_values || log.new_values ? toggleExpand(log.id) : undefined}
                      >
                        <td className="px-4 py-3">
                          {(log.old_values || log.new_values) && (
                            expandedRow === log.id ? (
                              <ChevronDown size={16} className="text-slate-400" />
                            ) : (
                              <ChevronRight size={16} className="text-slate-400" />
                            )
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {formatDateTime(log.created_at || log.timestamp)}
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-slate-800 dark:text-white">
                          {log.user?.full_name || log.user_name || 'System'}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={ACTION_VARIANTS[log.action] || 'default'} size="sm">
                            {log.action}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
                          {log.entity || log.entity_type || '-'}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400 truncate max-w-xs">
                          {log.details || log.description || '-'}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400 font-mono">
                          {log.ip_address || log.ip || '-'}
                        </td>
                      </tr>
                      {expandedRow === log.id && (log.old_values || log.new_values) && (
                        <tr key={`${log.id}-expanded`}>
                          <td colSpan={7} className="px-4 py-3 bg-slate-50 dark:bg-slate-800/30">
                            <div className="grid gap-4 md:grid-cols-2">
                              {log.old_values && (
                                <div>
                                  <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Old Values</p>
                                  <pre className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-3 overflow-x-auto text-slate-700 dark:text-slate-300">
                                    {typeof log.old_values === 'string' ? log.old_values : JSON.stringify(log.old_values, null, 2)}
                                  </pre>
                                </div>
                              )}
                              {log.new_values && (
                                <div>
                                  <p className="text-xs font-semibold text-slate-500 uppercase mb-2">New Values</p>
                                  <pre className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-3 overflow-x-auto text-slate-700 dark:text-slate-300">
                                    {typeof log.new_values === 'string' ? log.new_values : JSON.stringify(log.new_values, null, 2)}
                                  </pre>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4">
              <Pagination currentPage={page} totalPages={totalPages} onPageChange={goToPage} />
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

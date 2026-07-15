import { useState } from 'react';
import { ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react';
import LoadingSkeleton from './LoadingSkeleton';
import EmptyState from './EmptyState';
import CellErrorBoundary from './CellErrorBoundary';

function toDisplay(val) {
  if (val === null || val === undefined) return '-';
  if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (typeof val === 'object') return val?.name || val?.full_name || val?.label || JSON.stringify(val);
  return String(val);
}

export default function DataTable({
  columns = [],
  data = [],
  loading = false,
  emptyIcon,
  emptyTitle = 'No data found',
  emptyDescription,
  onRowClick,
  striped = false,
  className = '',
}) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const sortedData = [...data].sort((a, b) => {
    if (!sortConfig.key) return 0;
    const aVal = a[sortConfig.key];
    const bVal = b[sortConfig.key];
    if (aVal === bVal) return 0;
    if (aVal === null || aVal === undefined) return 1;
    if (bVal === null || bVal === undefined) return -1;
    const comparison = String(aVal).localeCompare(String(bVal), undefined, { numeric: true });
    return sortConfig.direction === 'asc' ? comparison : -comparison;
  });

  if (loading) {
    return <LoadingSkeleton rows={5} columns={columns.length} className={className} />;
  }

  if (!data.length) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
        className={className}
      />
    );
  }

  return (
    <div className={`overflow-x-auto rounded-xl border border-cream-300 dark:border-navy-700 ${className}`}>
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-cream-100 dark:bg-navy-800/50 border-b border-cream-300 dark:border-navy-700">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`
                  px-4 py-3 text-left text-sm font-semibold uppercase tracking-wider
                  text-cream-600 dark:text-navy-300
                  ${col.sortable ? 'cursor-pointer select-none hover:text-navy-800 dark:hover:text-cream-100' : ''}
                  ${col.width || ''}
                `}
                onClick={col.sortable ? () => handleSort(col.key) : undefined}
              >
                <div className="flex items-center gap-1.5">
                  {col.label}
                  {col.sortable && (
                    <span className="text-cream-500 dark:text-navy-400">
                      {sortConfig.key === col.key ? (
                        sortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
                      ) : (
                        <ArrowUpDown size={14} />
                      )}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-cream-300 dark:divide-navy-700">
          {sortedData.map((row, rowIndex) => (
            <tr
              key={row.id || rowIndex}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`
                transition-colors
                ${onRowClick ? 'cursor-pointer hover:bg-cream-100 dark:hover:bg-navy-800/50' : ''}
                ${striped && rowIndex % 2 === 1 ? 'bg-cream-100/50 dark:bg-navy-800/30' : ''}
              `}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-3 text-navy-800 dark:text-cream-100 ${col.width || ''}`}
                >
                  <CellErrorBoundary key={`${row.id || rowIndex}-${col.key}`}>
                    {col.render ? col.render(row[col.key], row) : toDisplay(row[col.key])}
                  </CellErrorBoundary>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

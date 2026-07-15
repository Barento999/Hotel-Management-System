const statusColors = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  COMPLETED: 'bg-emerald-100 text-emerald-800',
  FAILED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-purple-100 text-purple-800',
};

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
  lg: 'px-3 py-1.5 text-base',
};

export default function PaymentStatusBadge({ status, size = 'md' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${statusColors[status] || 'bg-gray-100 text-gray-800'} ${sizeClasses[size] || sizeClasses.md}`}
    >
      {status?.replace('_', ' ')}
    </span>
  );
}

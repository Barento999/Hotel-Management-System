const categoryColors = [
  'bg-blue-100 text-blue-800',
  'bg-emerald-100 text-emerald-800',
  'bg-amber-100 text-amber-800',
  'bg-purple-100 text-purple-800',
  'bg-red-100 text-red-800',
  'bg-teal-100 text-teal-800',
  'bg-orange-100 text-orange-800',
  'bg-pink-100 text-pink-800',
  'bg-indigo-100 text-indigo-800',
  'bg-gray-100 text-gray-800',
];

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
  lg: 'px-3 py-1.5 text-base',
};

export default function ExpenseCategoryBadge({ status, size = 'md' }) {
  const colorIndex = typeof status === 'number'
    ? status % categoryColors.length
    : Math.abs([...(status || '')].reduce((acc, ch) => acc + ch.charCodeAt(0), 0)) % categoryColors.length;

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${categoryColors[colorIndex]} ${sizeClasses[size] || sizeClasses.md}`}
    >
      {status}
    </span>
  );
}

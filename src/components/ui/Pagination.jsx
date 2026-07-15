import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

function getPageNumbers(currentPage, totalPages) {
  const pages = [];
  const delta = 2;
  const left = Math.max(2, currentPage - delta);
  const right = Math.min(totalPages - 1, currentPage + delta);

  pages.push(1);

  if (left > 2) {
    pages.push('...');
  }

  for (let i = left; i <= right; i++) {
    pages.push(i);
  }

  if (right < totalPages - 1) {
    pages.push('...');
  }

  if (totalPages > 1) {
    pages.push(totalPages);
  }

  return pages;
}

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className = '',
}) {
  if (totalPages <= 1) return null;

  const pages = getPageNumbers(currentPage, totalPages);

  return (
    <div className={`flex items-center justify-center gap-1 ${className}`}>
      <button
        onClick={() => onPageChange(1)}
        disabled={currentPage === 1}
        className="p-2 rounded-lg text-cream-600 hover:bg-cream-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors dark:text-navy-300 dark:hover:bg-navy-700"
      >
        <ChevronsLeft size={16} />
      </button>
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="p-2 rounded-lg text-cream-600 hover:bg-cream-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors dark:text-navy-300 dark:hover:bg-navy-700"
      >
        <ChevronLeft size={16} />
      </button>

      {pages.map((page, index) => (
        page === '...' ? (
          <span
            key={`ellipsis-${index}`}
            className="px-2 py-1 text-sm text-cream-500 dark:text-navy-400"
          >
            ...
          </span>
        ) : (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`
              min-w-[36px] h-9 px-2 text-sm font-medium rounded-lg transition-all duration-200
              ${
                currentPage === page
                  ? 'bg-gold-500 text-navy-900 shadow-sm font-semibold'
                  : 'text-navy-700 hover:bg-cream-200 dark:text-cream-300 dark:hover:bg-navy-700'
              }
            `}
          >
            {page}
          </button>
        )
      ))}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="p-2 rounded-lg text-cream-600 hover:bg-cream-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors dark:text-navy-300 dark:hover:bg-navy-700"
      >
        <ChevronRight size={16} />
      </button>
      <button
        onClick={() => onPageChange(totalPages)}
        disabled={currentPage === totalPages}
        className="p-2 rounded-lg text-cream-600 hover:bg-cream-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors dark:text-navy-300 dark:hover:bg-navy-700"
      >
        <ChevronsRight size={16} />
      </button>
    </div>
  );
}

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, X } from 'lucide-react';

export default function FilterDropdown({
  label,
  options = [],
  value,
  onChange,
  placeholder = 'All',
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedLabel = options.find((opt) => opt.value === value)?.label;

  return (
    <div ref={dropdownRef} className={`relative ${className}`}>
      <div className="flex items-center gap-2">
        {label && (
          <span className="text-sm font-medium text-navy-600 dark:text-navy-300 whitespace-nowrap">
            {label}:
          </span>
        )}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`
            flex items-center gap-2 px-3 py-2 text-sm rounded-lg border transition-all duration-200
            ${
              value
                ? 'border-gold-300 bg-gold-50 text-gold-700 dark:border-gold-600 dark:bg-gold-900/30 dark:text-gold-400'
                : 'border-cream-300 bg-white text-navy-700 hover:border-cream-400 dark:border-navy-600 dark:bg-navy-700 dark:text-cream-300 dark:hover:border-navy-500'
            }
          `}
        >
          {value ? selectedLabel : placeholder}
          <ChevronDown size={16} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
        {value && (
          <button
            onClick={() => onChange?.('')}
            className="p-1 rounded text-cream-500 hover:text-navy-800 dark:text-navy-400 dark:hover:text-cream-100 transition-colors"
          >
            <X size={14} />
          </button>
        )}
      </div>
      {isOpen && (
        <div className="absolute z-50 mt-1 w-48 py-1 bg-white dark:bg-navy-800 rounded-lg border border-cream-300 dark:border-navy-700 shadow-lg animate-slide-in-down">
          {options.map((option) => (
            <button
              key={option.value}
              onClick={() => {
                onChange?.(option.value);
                setIsOpen(false);
              }}
              className={`
                w-full px-3 py-2 text-sm text-left transition-colors
                ${
                  value === option.value
                    ? 'bg-gold-50 text-gold-600 dark:bg-gold-900/30 dark:text-gold-400'
                    : 'text-navy-700 hover:bg-cream-100 dark:text-cream-300 dark:hover:bg-navy-700'
                }
              `}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

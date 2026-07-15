import { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';

export default function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  debounceMs = 300,
  className = '',
}) {
  const [internalValue, setInternalValue] = useState(value || '');
  const timeoutRef = useRef(null);

  useEffect(() => {
    setInternalValue(value || '');
  }, [value]);

  const handleChange = (e) => {
    const newValue = e.target.value;
    setInternalValue(newValue);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      onChange?.(newValue);
    }, debounceMs);
  };

  const handleClear = () => {
    setInternalValue('');
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    onChange?.('');
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <div className={`relative ${className}`}>
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-cream-500 dark:text-navy-400">
        <Search size={18} />
      </div>
      <input
        type="text"
        value={internalValue}
        onChange={handleChange}
        placeholder={placeholder}
        className="
          w-full pl-10 pr-9 py-2 text-sm rounded-lg border transition-all duration-200
          bg-white text-navy-800 placeholder-cream-500
          border-cream-300 hover:border-cream-400
          focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20
          dark:bg-navy-700 dark:text-cream-100 dark:placeholder-navy-400
          dark:border-navy-600 dark:hover:border-navy-500
          dark:focus:border-gold-400 dark:focus:ring-gold-400/20
        "
      />
      {internalValue && (
        <button
          onClick={handleClear}
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-cream-500 hover:text-navy-800 dark:text-navy-400 dark:hover:text-cream-100 transition-colors"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

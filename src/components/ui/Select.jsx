import { ChevronDown } from 'lucide-react';

export default function Select({
  label,
  options = [],
  value,
  onChange,
  placeholder = 'Select an option',
  error,
  disabled = false,
  required = false,
  className = '',
  id,
}) {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={selectId}
          className="text-sm font-medium text-navy-700 dark:text-cream-300"
        >
          {label}
          {required && <span className="text-alert-500 ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
          className={`
            w-full px-3 py-2 text-sm rounded-lg border appearance-none transition-all duration-200
            bg-white text-navy-800
            border-cream-300 hover:border-cream-400
            focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20
            disabled:bg-cream-100 disabled:text-cream-500 disabled:cursor-not-allowed
            dark:bg-navy-700 dark:text-cream-100
            dark:border-navy-600 dark:hover:border-navy-500
            dark:focus:border-gold-400 dark:focus:ring-gold-400/20
            dark:disabled:bg-navy-800 dark:disabled:text-navy-500
            ${error ? 'border-alert-500 focus:border-alert-500 focus:ring-alert-500/20 dark:border-alert-400 dark:focus:border-alert-400 dark:focus:ring-alert-400/20' : ''}
          `}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-cream-500 dark:text-navy-400">
          <ChevronDown size={18} />
        </div>
      </div>
      {error && (
        <p className="text-xs text-alert-500 dark:text-alert-400">{error}</p>
      )}
    </div>
  );
}

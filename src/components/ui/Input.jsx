import { forwardRef } from 'react';

const Input = forwardRef(function Input({
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  disabled = false,
  required = false,
  className = '',
  id,
  ...props
}, ref) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-navy-700 dark:text-cream-300"
        >
          {label}
          {required && <span className="text-alert-500 ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        {LeftIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-cream-500 dark:text-navy-400">
            <LeftIcon size={18} />
          </div>
        )}
        <input
          ref={ref}
          id={inputId}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          className={`
            w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200
            bg-white text-navy-800 placeholder-cream-500
            border-cream-300 hover:border-cream-400
            focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20
            disabled:bg-cream-100 disabled:text-cream-500 disabled:cursor-not-allowed
            dark:bg-navy-700 dark:text-cream-100 dark:placeholder-navy-400
            dark:border-navy-600 dark:hover:border-navy-500
            dark:focus:border-gold-400 dark:focus:ring-gold-400/20
            dark:disabled:bg-navy-800 dark:disabled:text-navy-500
            ${error ? 'border-alert-500 focus:border-alert-500 focus:ring-alert-500/20 dark:border-alert-400 dark:focus:border-alert-400 dark:focus:ring-alert-400/20' : ''}
            ${LeftIcon ? 'pl-10' : ''}
            ${RightIcon ? 'pr-10' : ''}
          `}
          {...props}
        />
        {RightIcon && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-cream-500 dark:text-navy-400">
            <RightIcon size={18} />
          </div>
        )}
      </div>
      {error && (
        <p className="text-xs text-alert-500 dark:text-alert-400">{error}</p>
      )}
    </div>
  );
});

export default Input;

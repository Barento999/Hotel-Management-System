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
          className="text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        {LeftIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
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
            bg-white text-slate-900 placeholder-slate-400
            border-slate-300 hover:border-slate-400
            focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20
            disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed
            dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500
            dark:border-slate-600 dark:hover:border-slate-500
            dark:focus:border-blue-400 dark:focus:ring-blue-400/20
            dark:disabled:bg-slate-900 dark:disabled:text-slate-600
            ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20 dark:border-red-400 dark:focus:border-red-400 dark:focus:ring-red-400/20' : ''}
            ${LeftIcon ? 'pl-10' : ''}
            ${RightIcon ? 'pr-10' : ''}
          `}
          {...props}
        />
        {RightIcon && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
            <RightIcon size={18} />
          </div>
        )}
      </div>
      {error && (
        <p className="text-xs text-red-500 dark:text-red-400">{error}</p>
      )}
    </div>
  );
});

export default Input;

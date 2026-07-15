import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'bg-gold-500 text-navy-900 hover:bg-gold-600 active:bg-gold-700 shadow-sm font-semibold',
  secondary: 'bg-navy-600 text-cream-100 hover:bg-navy-700 active:bg-navy-800 shadow-sm dark:bg-navy-500 dark:hover:bg-navy-600',
  success: 'bg-emerald-500 text-white hover:bg-emerald-600 active:bg-emerald-700 shadow-sm dark:bg-emerald-600 dark:hover:bg-emerald-700',
  warning: 'bg-amber-500 text-white hover:bg-amber-600 active:bg-amber-700 shadow-sm',
  danger: 'bg-alert-500 text-white hover:bg-alert-600 active:bg-alert-700 shadow-sm dark:bg-alert-500 dark:hover:bg-alert-600',
  ghost: 'text-navy-600 hover:bg-cream-200 active:bg-cream-300 dark:text-cream-300 dark:hover:bg-navy-700 dark:active:bg-navy-600',
  outline: 'border-2 border-gold-500 text-gold-600 hover:bg-gold-50 active:bg-gold-100 dark:border-gold-400 dark:text-gold-400 dark:hover:bg-navy-800',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs gap-1.5 rounded-md',
  md: 'px-4 py-2 text-sm gap-2 rounded-lg',
  lg: 'px-6 py-3 text-base gap-2.5 rounded-lg',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  fullWidth = false,
  className = '',
  type = 'button',
  onClick,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`
        inline-flex items-center justify-center font-medium transition-all duration-200
        disabled:opacity-50 disabled:cursor-not-allowed
        focus:outline-none focus:ring-2 focus:ring-gold-500 focus:ring-offset-2
        dark:focus:ring-offset-navy-800
        ${variants[variant] || variants.primary}
        ${sizes[size] || sizes.md}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      {...props}
    >
      {loading ? (
        <Loader2 className="animate-spin" size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} />
      ) : LeftIcon ? (
        <LeftIcon size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} />
      ) : null}
      {children}
      {!loading && RightIcon && (
        <RightIcon size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} />
      )}
    </button>
  );
}

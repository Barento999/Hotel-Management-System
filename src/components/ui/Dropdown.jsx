import { useState, useRef, useEffect } from 'react';

const positionClasses = {
  'bottom-start': 'top-full left-0 mt-1',
  'bottom-end': 'top-full right-0 mt-1',
  'top-start': 'bottom-full left-0 mb-1',
  'top-end': 'bottom-full right-0 mb-1',
};

export default function Dropdown({
  trigger,
  items = [],
  position = 'bottom-start',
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

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen]);

  const handleItemClick = (item) => {
    item.onClick?.();
    setIsOpen(false);
  };

  return (
    <div ref={dropdownRef} className={`relative inline-block ${className}`}>
      <div onClick={() => setIsOpen(!isOpen)}>
        {trigger}
      </div>
      {isOpen && (
        <div
          className={`
            absolute z-50 min-w-[160px] py-1
            bg-white dark:bg-navy-800
            rounded-lg border border-cream-300 dark:border-navy-700
            shadow-lg
            animate-scale-in
            ${positionClasses[position] || positionClasses['bottom-start']}
          `}
        >
          {items.map((item, index) => (
            item.divider ? (
              <div
                key={index}
                className="my-1 border-t border-cream-300 dark:border-navy-700"
              />
            ) : (
              <button
                key={index}
                onClick={() => handleItemClick(item)}
                disabled={item.disabled}
                className={`
                  w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors text-left
                  ${item.danger
                    ? 'text-alert-600 hover:bg-alert-50 dark:text-alert-400 dark:hover:bg-alert-900/20'
                    : 'text-navy-700 hover:bg-cream-100 dark:text-cream-300 dark:hover:bg-navy-700'
                  }
                  ${item.disabled ? 'opacity-50 cursor-not-allowed' : ''}
                `}
              >
                {item.icon && <item.icon size={16} />}
                {item.label}
              </button>
            )
          ))}
        </div>
      )}
    </div>
  );
}

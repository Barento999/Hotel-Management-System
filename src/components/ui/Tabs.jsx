import { useState } from 'react';

export default function Tabs({
  tabs = [],
  defaultTab,
  activeTab: controlledTab,
  onChange,
  style = 'underline',
  className = '',
}) {
  const [internalTab, setInternalTab] = useState(defaultTab || tabs[0]?.key || '');
  const activeTab = controlledTab !== undefined ? controlledTab : internalTab;

  const handleTabClick = (key) => {
    if (controlledTab === undefined) {
      setInternalTab(key);
    }
    onChange?.(key);
  };

  if (style === 'pill') {
    return (
      <div className={`flex gap-1 p-1 bg-cream-200 dark:bg-navy-800 rounded-xl ${className}`}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleTabClick(tab.key)}
            className={`
              flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200
              ${
                activeTab === tab.key
                  ? 'bg-white text-gold-600 shadow-sm dark:bg-navy-700 dark:text-gold-400'
                  : 'text-navy-600 hover:text-navy-800 hover:bg-white/50 dark:text-navy-300 dark:hover:text-cream-100 dark:hover:bg-navy-700/50'
              }
            `}
          >
            {tab.icon && <tab.icon size={16} />}
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={`
                  px-1.5 py-0.5 text-xs rounded-full
                  ${
                    activeTab === tab.key
                      ? 'bg-gold-100 text-gold-600 dark:bg-gold-900/30 dark:text-gold-400'
                      : 'bg-cream-300 text-navy-600 dark:bg-navy-600 dark:text-cream-300'
                  }
                `}
              >
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className={`border-b border-cream-300 dark:border-navy-700 ${className}`}>
      <nav className="flex gap-0 overflow-x-auto -mb-px">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleTabClick(tab.key)}
            className={`
              flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all duration-200 whitespace-nowrap
              ${
                activeTab === tab.key
                  ? 'border-gold-500 text-gold-600 dark:border-gold-400 dark:text-gold-400'
                  : 'border-transparent text-cream-600 hover:text-navy-800 hover:border-cream-400 dark:text-navy-300 dark:hover:text-cream-100 dark:hover:border-navy-600'
              }
            `}
          >
            {tab.icon && <tab.icon size={16} />}
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={`
                  px-1.5 py-0.5 text-xs rounded-full
                  ${
                    activeTab === tab.key
                      ? 'bg-gold-100 text-gold-600 dark:bg-gold-900/30 dark:text-gold-400'
                      : 'bg-cream-300 text-navy-600 dark:bg-navy-600 dark:text-cream-300'
                  }
                `}
              >
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </nav>
    </div>
  );
}

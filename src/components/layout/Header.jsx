import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  Menu,
  Sun,
  Moon,
  Bell,
  ChevronDown,
  User,
  Settings,
  LogOut,
} from 'lucide-react';

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/rooms': 'Rooms',
  '/room-types': 'Room Types',
  '/bookings': 'Bookings',
  '/guests': 'Guests',
  '/payments': 'Payments',
  '/invoices': 'Invoices',
  '/housekeeping': 'Housekeeping',
  '/staff': 'Staff',
  '/departments': 'Departments',
  '/restaurant': 'Restaurant',
  '/inventory': 'Inventory',
  '/suppliers': 'Suppliers',
  '/expenses': 'Expenses',
  '/revenue': 'Revenue',
  '/reports': 'Reports',
  '/settings': 'Settings',
  '/audit-logs': 'Audit Logs',
};

export default function Header({ onMenuToggle, pathname }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    setProfileOpen(false);
    logout();
    navigate('/login');
  };

  const title = PAGE_TITLES[pathname] || 'HotelManager';
  const date = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <header className="h-14 bg-navy-900 dark:bg-navy-950 border-b border-navy-800 dark:border-navy-900 px-4 lg:px-5 flex items-center justify-between gap-4 flex-shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          className="p-1.5 rounded-md text-navy-300 hover:text-cream-100 hover:bg-navy-800 transition-colors lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        <span className="text-sm font-medium text-gold-500 tracking-wide">
          Grand Prestige PMS
        </span>
        <div className="w-px h-4 bg-navy-700 hidden sm:block" />
        <div className="hidden sm:block">
          <h1 className="text-sm font-medium text-cream-100">
            {title}
          </h1>
          <p className="text-[11px] text-navy-400 leading-none mt-0.5">
            {date}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded-md text-navy-400 hover:text-cream-100 hover:bg-navy-800 transition-colors"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button className="relative p-1.5 rounded-md text-navy-400 hover:text-cream-100 hover:bg-navy-800 transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
        </button>

        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-md hover:bg-navy-800 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-gold-500 flex items-center justify-center">
              <span className="text-xs font-semibold text-navy-900">
                {user?.full_name?.charAt(0) || 'U'}
              </span>
            </div>
            <ChevronDown
              className={`w-3 h-3 text-navy-400 transition-transform hidden sm:block ${
                profileOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-navy-800 rounded-xl shadow-lg border border-cream-300 dark:border-navy-700 py-1 z-50 animate-scale-in">
              <div className="px-4 py-3 border-b border-cream-200 dark:border-navy-700">
                <p className="text-sm font-medium text-navy-800 dark:text-cream-100 truncate">
                  {user?.full_name || 'User'}
                </p>
                <p className="text-xs text-cream-600 dark:text-navy-400 truncate">
                  {user?.email || ''}
                </p>
              </div>
              <button
                onClick={() => { setProfileOpen(false); navigate('/settings'); }}
                className="flex items-center gap-3 w-full px-4 py-2 text-sm text-cream-700 dark:text-navy-200 hover:bg-cream-100 dark:hover:bg-navy-700 transition-colors"
              >
                <User className="w-4 h-4" /> Profile
              </button>
              <button
                onClick={() => { setProfileOpen(false); navigate('/settings'); }}
                className="flex items-center gap-3 w-full px-4 py-2 text-sm text-cream-700 dark:text-navy-200 hover:bg-cream-100 dark:hover:bg-navy-700 transition-colors"
              >
                <Settings className="w-4 h-4" /> Settings
              </button>
              <div className="border-t border-cream-200 dark:border-navy-700 mt-1" />
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

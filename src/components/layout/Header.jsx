import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  Menu,
  Search,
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
  '/dashboard': 'Dashboard',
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

const DETAIL_TITLES = {
  '/rooms/': 'Room Details',
  '/bookings/': 'Booking Details',
  '/guests/': 'Guest Details',
  '/invoices/': 'Invoice Details',
};

function getTitle(pathname) {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  for (const [prefix, title] of Object.entries(DETAIL_TITLES)) {
    if (pathname.startsWith(prefix)) return title;
  }
  return 'Grand Prestige';
}

export default function Header({ onMenuToggle, pathname }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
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

  const title = getTitle(pathname);
  const date = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <header className="h-16 bg-white dark:bg-navy-800 border-b border-cream-300 dark:border-navy-700 px-4 lg:px-6 flex items-center justify-between gap-4 flex-shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
            className="p-2 rounded-lg text-cream-700 hover:bg-cream-200 dark:text-navy-300 dark:hover:bg-navy-700 transition-colors lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-lg font-semibold text-navy-800 dark:text-cream-100">
            {title}
          </h1>
          <p className="text-xs text-cream-600 dark:text-navy-400 hidden sm:block">
            {date}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cream-500 dark:text-navy-400" />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-56 lg:w-72 pl-9 pr-3 py-2 text-sm bg-cream-100 dark:bg-navy-700 border border-cream-300 dark:border-navy-600 rounded-lg text-navy-800 dark:text-cream-200 placeholder-cream-500 dark:placeholder-navy-400 focus:ring-2 focus:ring-gold-500/20 focus:border-gold-500 transition-all"
          />
        </div>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-cream-700 hover:bg-cream-200 dark:text-navy-300 dark:hover:bg-navy-700 transition-colors"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        <button className="relative p-2 rounded-lg text-cream-700 hover:bg-cream-200 dark:text-navy-300 dark:hover:bg-navy-700 transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-lg hover:bg-cream-200 dark:hover:bg-navy-700 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gold-100 dark:bg-gold-900/40 flex items-center justify-center">
              <span className="text-sm font-semibold text-gold-700 dark:text-gold-400">
                {user?.full_name?.charAt(0) || 'U'}
              </span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-cream-500 dark:text-navy-400 transition-transform hidden sm:block ${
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
                onClick={() => {
                  setProfileOpen(false);
                  navigate(user?.role === 'CUSTOMER' ? '/my-account' : '/settings');
                }}
                className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-cream-700 dark:text-navy-200 hover:bg-cream-100 dark:hover:bg-navy-700 transition-colors"
              >
                <User className="w-4 h-4" />
                Profile
              </button>
              <button
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/settings');
                }}
                className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-cream-700 dark:text-navy-200 hover:bg-cream-100 dark:hover:bg-navy-700 transition-colors"
              >
                <Settings className="w-4 h-4" />
                Settings
              </button>
              <div className="border-t border-cream-200 dark:border-navy-700 mt-1" />
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

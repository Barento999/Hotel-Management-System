import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SIDEBAR_NAV } from '../../constants';
import { Hotel, LogOut, ChevronLeft } from 'lucide-react';

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const role = user?.role;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const visibleCategories = SIDEBAR_NAV.filter((cat) =>
    cat.items.some((item) => item.roles.includes(role))
  ).map((cat) => ({
    ...cat,
    items: cat.items.filter((item) => item.roles.includes(role)),
  }));

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-navy-800 dark:bg-navy-900 border-r border-navy-700 flex flex-col transition-transform duration-300 ease-in-out
          ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-navy-700">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gold-500 rounded-lg flex items-center justify-center">
              <Hotel className="w-5 h-5 text-navy-900" />
            </div>
            <span className="text-lg font-bold text-cream-100">
              HotelManager
            </span>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1 rounded-md text-navy-300 hover:text-cream-100 hover:bg-navy-700 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3">
          {visibleCategories.map((cat) => (
            <div key={cat.category} className="mb-5">
              <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-navy-400">
                {cat.category}
              </p>
              <div className="space-y-0.5">
                {cat.items.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    end={item.path === '/'}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150
                      ${
                        isActive
                          ? 'bg-navy-700 text-gold-400'
                          : 'text-navy-200 hover:bg-navy-700/50 hover:text-cream-100'
                      }`
                    }
                  >
                    <item.icon className="w-5 h-5 flex-shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-navy-700 px-4 py-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-gold-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-semibold text-gold-400">
                {user?.full_name?.charAt(0) || 'U'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-cream-100 truncate">
                {user?.full_name || 'User'}
              </p>
              <p className="text-xs text-navy-300 capitalize truncate">
                {user?.role?.replace(/_/g, ' ').toLowerCase()}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm font-medium text-red-400 hover:bg-red-900/20 hover:text-red-300 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}

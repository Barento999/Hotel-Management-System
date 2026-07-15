import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { SIDEBAR_NAV } from "../../constants";
import { Hotel, LogOut, ChevronLeft } from "lucide-react";

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const role = user?.role;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const visibleCategories = SIDEBAR_NAV.filter((cat) =>
    cat.items.some((item) => item.roles.includes(role)),
  ).map((cat) => ({
    ...cat,
    items: cat.items.filter((item) => item.roles.includes(role)),
  }));

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/30 z-40 lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-75 bg-white dark:bg-navy-800 border-r border-cream-300 dark:border-navy-700 flex flex-col transition-transform duration-300 ease-in-out
          ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="flex items-center justify-between px-4 h-16 border-b border-cream-200 dark:border-navy-700">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gold-500 rounded-md flex items-center justify-center">
              <Hotel className="w-4 h-4 text-navy-900" />
            </div>
            <span className="text-sm font-semibold text-navy-800 dark:text-cream-100">
              Grand Prestige
            </span>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1 rounded text-cream-600 hover:text-navy-800 hover:bg-cream-100 dark:text-navy-400 dark:hover:text-cream-100 dark:hover:bg-navy-800 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3">
          {visibleCategories.map((cat) => (
            <div key={cat.category} className="mb-5">
              <p className="px-3 mb-1 text-xs font-semibold uppercase tracking-wider text-cream-600 dark:text-navy-500">

                {cat.category}
              </p>
              <div className="space-y-0.5">
                {cat.items.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    end={item.path === "/"}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-all duration-150
                      ${
                        isActive
                          ? "bg-navy-50 dark:bg-[#152035] text-navy-800 dark:text-cream-100"
                          : "text-blue-600 dark:text-navy-400 hover:bg-navy-50 dark:hover:bg-navy-800 hover:text-navy-800 dark:hover:text-cream-100"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon
                          className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-gold-500" : "text-cream-500 dark:text-navy-500"}`}
                        />
                        <span
                          className={`${isActive ? "text-navy-1000 dark:text-cream-100" : "text-cream-700 dark:text-navy-300"}`}
                        >
                          {item.label}
                        </span>
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-cream-200 dark:border-navy-800 px-3 py-3">
          <div className="flex items-center gap-2.5 mb-2 px-1">
            <div className="w-8 h-8 rounded-full bg-cream-200 dark:bg-navy-800 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-semibold text-navy-700 dark:text-cream-300">
                {user?.full_name?.charAt(0) || "U"}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium text-navy-800 dark:text-cream-100">
                {user?.full_name || "User"}
              </p>
              <p className="text-xs text-cream-600 dark:text-navy-400 capitalize truncate">
                {user?.role?.replace(/_/g, " ").toLowerCase()}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-md text-sm font-medium text-cream-600 dark:text-navy-400 hover:bg-cream-100 dark:hover:bg-navy-800 hover:text-red-500 dark:hover:text-red-400 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
